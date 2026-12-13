# Thư mục mô hình

Đặt mô hình PhoBERT đã fine-tune vào `models/phobert-uit-vsfc/` (đầu ra của `python -m training.train_phobert`):

```
models/phobert-uit-vsfc/
├── config.json, model.safetensors        # PyTorch
├── model.onnx (tuỳ chọn)                  # python -m training.export_onnx
├── vocab.txt, bpe.codes, tokenizer_config.json, ...
├── label_map.json, preprocess.json        # bắt buộc giữ để suy luận đúng thứ tự nhãn & cách tách từ
└── eval/test_metrics.json                 # số liệu đưa vào báo cáo (Macro-F1)
```

Không commit trọng số (~540 MB) lên GitHub — dùng Git LFS, Google Drive hoặc Hugging Face Hub
(khi đó đặt `MODEL_DIR=<tên-tài-khoản>/<tên-model>`).
