"""
Aahara Indian Food Recognition — Fine-Tuning & Export Pipeline
=============================================================

NOTE: This training pipeline is designed for GPU execution (e.g., NVIDIA A100/L4/T4).
In the production web & mobile runtime, live inference uses the server-side
Gemini multimodal vision pipeline (`server/geminiService.ts`) grounded against
the curated IFCT/NIN Indian Food Database (`src/shared/indianFoodDatabase.ts`).
No model weights are claimed to be pre-trained by this script until executed on a GPU.

Recommended Open Datasets & Licenses:
1. Food-101 (ETH Zurich) — 101 classes, 101,000 images (MIT/academic research license; verify commercial terms)
2. Indian Food Images Dataset (Hugging Face / Kaggle) — ~80 regional Indian classes
   (e.g., masala dosa, idli, chapati, poha, biryani, gulab jamun, sambar, dal tadka)
3. UECFOOD-256 / VIREO Food-172 (academic benchmarks for multi-item Asian/plate segmentation)

Base Architecture Choice:
- MobileNetV3-Large / ConvNeXt-Tiny (`timm`) selected for:
  * Fast inference (<25ms GPU, <80ms mobile ONNX/CoreML/NNAPI)
  * Small footprint (~16–110 MB quantized)
  * Clean ONNX export for on-device Redmi Note 13 Pro 5G Snapdragon 7s Gen 2 NPU/GPU acceleration
"""

import argparse
from pathlib import Path
import json
import torch
import torch.nn as nn
from torch.utils.data import DataLoader
from torchvision import transforms
import timm
from datasets import load_dataset


INDIAN_PRIORITY_CLASSES = [
    "idli", "rava_idli", "masala_dosa", "plain_dosa", "uttapam", "pesarattu",
    "pongal", "upma", "medu_vada", "sambar", "curd_rice", "lemon_rice",
    "bisi_bele_bath", "ragi_mudde", "akki_rotti", "chapati", "naan",
    "aloo_paratha", "chole", "rajma", "dal_tadka", "palak_paneer",
    "paneer_butter_masala", "aloo_gobi", "jeera_rice", "biryani", "khichdi",
    "poha", "dhokla", "samosa", "pakora", "pav_bhaji", "vada_pav",
    "bhel_puri", "pani_puri", "gulab_jamun", "rasgulla", "jalebi", "kheer",
]


def build_transforms(image_size: int = 224):
    train_tf = transforms.Compose([
        transforms.RandomResizedCrop(image_size, scale=(0.75, 1.0)),
        transforms.RandomHorizontalFlip(p=0.5),
        transforms.ColorJitter(brightness=0.18, contrast=0.18, saturation=0.15),
        transforms.ToTensor(),
        transforms.Normalize(mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225)),
    ])
    val_tf = transforms.Compose([
        transforms.Resize(int(image_size * 1.14)),
        transforms.CenterCrop(image_size),
        transforms.ToTensor(),
        transforms.Normalize(mean=(0.485, 0.456, 0.406), std=(0.229, 0.224, 0.225)),
    ])
    return train_tf, val_tf


def train(args: argparse.Namespace):
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    print(f"Training device: {device}")

    # Load Hugging Face Food-101 or custom Indian Food ImageFolder dataset
    if args.dataset_dir:
        from torchvision.datasets import ImageFolder
        train_tf, val_tf = build_transforms(args.image_size)
        train_ds = ImageFolder(Path(args.dataset_dir) / "train", transform=train_tf)
        val_ds = ImageFolder(Path(args.dataset_dir) / "val", transform=val_tf)
        class_names = train_ds.classes
    else:
        ds = load_dataset(args.hf_dataset)
        train_tf, val_tf = build_transforms(args.image_size)
        label_feature = ds["train"].features["label"]
        class_names = getattr(label_feature, "names", INDIAN_PRIORITY_CLASSES)

        def wrap_split(split, tf):
            def _collate(batch):
                imgs = [tf(item["image"].convert("RGB")) for item in batch]
                labels = [item["label"] for item in batch]
                return torch.stack(imgs), torch.tensor(labels, dtype=torch.long)
            return split, _collate

        train_ds, train_collate = wrap_split(ds["train"], train_tf)
        val_split_name = "validation" if "validation" in ds else "test"
        val_ds, val_collate = wrap_split(ds[val_split_name], val_tf)

    num_classes = len(class_names)
    model = timm.create_model(args.backbone, pretrained=True, num_classes=num_classes)
    model.to(device)

    optimizer = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=1e-4)
    scheduler = torch.optim.lr_scheduler.CosineAnnealingLR(optimizer, T_max=args.epochs)
    criterion = nn.CrossEntropyLoss(label_smoothing=0.1)

    if args.dataset_dir:
        train_loader = DataLoader(train_ds, batch_size=args.batch_size, shuffle=True, num_workers=4)
        val_loader = DataLoader(val_ds, batch_size=args.batch_size, shuffle=False, num_workers=4)
    else:
        train_loader = DataLoader(train_ds, batch_size=args.batch_size, shuffle=True, collate_fn=train_collate)
        val_loader = DataLoader(val_ds, batch_size=args.batch_size, shuffle=False, collate_fn=val_collate)

    best_acc = 0.0
    out_dir = Path(args.output_dir)
    out_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / "classes.json").write_text(json.dumps(class_names, indent=2))

    for epoch in range(1, args.epochs + 1):
        model.train()
        total_loss = 0.0
        for images, labels in train_loader:
            images, labels = images.to(device), labels.to(device)
            optimizer.zero_grad()
            logits = model(images)
            loss = criterion(logits, labels)
            loss.backward()
            optimizer.step()
            total_loss += loss.item() * images.size(0)
        scheduler.step()

        model.eval()
        correct = 0
        total = 0
        with torch.no_grad():
            for images, labels in val_loader:
                images, labels = images.to(device), labels.to(device)
                preds = model(images).argmax(dim=1)
                correct += (preds == labels).sum().item()
                total += labels.size(0)

        val_acc = correct / max(1, total)
        print(f"Epoch {epoch}/{args.epochs} | loss={total_loss/max(1, len(train_ds)):.4f} | val_acc={val_acc:.4f}")

        if val_acc > best_acc:
            best_acc = val_acc
            torch.save(model.state_dict(), out_dir / "best_indian_food_model.pt")

    # Export ONNX for mobile / edge deployment
    dummy = torch.randn(1, 3, args.image_size, args.image_size, device=device)
    torch.onnx.export(
        model,
        dummy,
        str(out_dir / "indian_food_classifier.onnx"),
        input_names=["image"],
        output_names=["logits"],
        dynamic_axes={"image": {0: "batch"}, "logits": {0: "batch"}},
        opset_version=17,
    )
    print(f"Saved ONNX model and best checkpoint (val_acc={best_acc:.4f}) to {out_dir}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Fine-tune Indian food classifier")
    parser.add_argument("--backbone", default="convnext_tiny.fb_in22k_ft_in1k")
    parser.add_argument("--hf-dataset", default="rajistics/indian_food_images")
    parser.add_argument("--dataset-dir", default="")
    parser.add_argument("--epochs", type=int, default=12)
    parser.add_argument("--batch-size", type=int, default=32)
    parser.add_argument("--image-size", type=int, default=224)
    parser.add_argument("--lr", type=float, default=3e-4)
    parser.add_argument("--output-dir", default="./artifacts/indian_food_v1")
    args = parser.parse_args()
    train(args)
