import os
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

from tensorflow.keras.applications import EfficientNetB0
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D
from tensorflow.keras.models import Model

print("Loading AI model...")

base_model = EfficientNetB0(
    weights='imagenet',
    include_top=False,
    input_shape=(224,224,3)
)

base_model.trainable = False

x = GlobalAveragePooling2D()(base_model.output)

x = Dense(128, activation='relu')(x)

output = Dense(4, activation='softmax')(x)

tomato_model = Model(
    inputs=base_model.input,
    outputs=output
)

tomato_model.load_weights("models/tomato.weights.h5")

print("✅ AI Model Loaded Successfully")