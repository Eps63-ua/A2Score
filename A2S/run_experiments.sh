#!/bin/bash

set -e

MODE=${1:-quick}
ENCODING=${ENCODING:-kern}
BATCH_SIZE=${BATCH_SIZE:-16}
EPOCHS=${EPOCHS:-300}
PATIENCE=${PATIENCE:-20}

echo "Modo: $MODE"
echo "Encoding: $ENCODING"
echo "Batch size: $BATCH_SIZE"
echo "Epochs: $EPOCHS"
echo "Patience: $PATIENCE"

if [ "$MODE" = "quick" ]; then
    echo "Prueba rapida: individual clarinet + general pequeño"

    python train.py --experiment_id 101 --encoding $ENCODING --batch_size 2 --epochs 1 --patience 1
    python train.py --experiment_id 200 --encoding $ENCODING --batch_size 2 --epochs 1 --patience 1

elif [ "$MODE" = "individuals" ]; then
    echo "Entrenando todos los modelos individuales"

    for i in {101..108}; do
        python train.py --experiment_id $i --encoding $ENCODING --batch_size $BATCH_SIZE --epochs $EPOCHS --patience $PATIENCE
    done

elif [ "$MODE" = "general" ]; then
    echo "Entrenando modelo general con todos los instrumentos"

    python train.py --experiment_id 201 --encoding $ENCODING --batch_size $BATCH_SIZE --epochs $EPOCHS --patience $PATIENCE

elif [ "$MODE" = "all" ]; then
    echo "Entrenando general + todos los individuales"

    python train.py --experiment_id 201 --encoding $ENCODING --batch_size $BATCH_SIZE --epochs $EPOCHS --patience $PATIENCE

    for i in {101..108}; do
        python train.py --experiment_id $i --encoding $ENCODING --batch_size $BATCH_SIZE --epochs $EPOCHS --patience $PATIENCE
    done

elif [ "$MODE" = "final_app" ]; then
    echo "Entrenando modelo general final para la aplicación"

    python train.py \
        --experiment_id 300 \
        --encoding $ENCODING \
        --batch_size $BATCH_SIZE \
        --epochs $EPOCHS \
        --patience $PATIENCE

else
    echo "Modo no reconocido: $MODE"
    echo "Usa: quick, individuals, general, final_app o all"
    exit 1
fi