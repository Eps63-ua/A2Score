print("Training from scratch")

train_model(
    experiment_id=args.experiment_id,
    encoding=args.encoding,
    w2i=w2i,
    i2w=i2w,
    device=device,
    epochs=args.epochs,
    patience=args.patience,
    batch_size=args.batch_size,
)