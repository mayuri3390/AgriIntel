import os
import re
import tempfile
os.environ['TF_CPP_MIN_LOG_LEVEL'] = '3'

import h5py
import numpy as np
from tensorflow.keras.applications import EfficientNetB0
from tensorflow.keras.applications.efficientnet import preprocess_input
from tensorflow.keras.layers import Dense, GlobalAveragePooling2D
from tensorflow.keras.models import Model
from tensorflow.keras.preprocessing import image

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TOMATO_WEIGHTS_PATH = os.path.join(BACKEND_DIR, "models", "tomato.weights.h5")


def _base_prefix(name):
    """Strip trailing numeric auto-suffixes (e.g. 'dense_2' -> 'dense')."""
    return re.sub(r'_\d+$', '', name)


def _h5_sort_key(key):
    m = re.search(r'_(\d+)$', key)
    return (_base_prefix(key), int(m.group(1)) if m else -1)


def load_keras3_weights(model, weights_path):
    """Load Keras 3 `.weights.h5` files cleanly into a Keras 2 / TF 2.15 model.

    Keras 3 stores weights under `layers/<h5_key>/vars/{0,1,...}` instead of
    Keras 2's root `layer_names` schema, which causes `model.load_weights()` in
    TF 2.15 to fail on layers like `normalization`. This helper maps every
    weight-bearing layer 1-to-1 and verifies variable counts and shapes.
    """
    with h5py.File(weights_path, 'r') as f:
        if 'layers' not in f:
            model.load_weights(weights_path)
            return

        h5_layers = f['layers']
        name_to_key = {}
        nonempty_keys = set()
        for key in h5_layers.keys():
            grp = h5_layers[key]
            if 'vars' in grp and len(grp['vars']) > 0:
                nonempty_keys.add(key)
                saved_name = grp['vars'].attrs.get('name')
                if saved_name:
                    name_to_key[saved_name] = key

        prefix_queues = {}
        for key in sorted(nonempty_keys, key=_h5_sort_key):
            prefix_queues.setdefault(_base_prefix(key), []).append(key)

        used_keys = set()
        layer_to_key = {}

        # Match backbone layers by exact saved layer name first.
        for layer in model.layers:
            if not layer.weights:
                continue
            key = name_to_key.get(layer.name)
            if key and key not in used_keys:
                layer_to_key[layer.name] = key
                used_keys.add(key)

        # Match remaining layers (e.g. auto-numbered normalization/dense) in order.
        for layer in model.layers:
            if not layer.weights or layer.name in layer_to_key:
                continue
            prefix = _base_prefix(layer.name)
            candidates = [k for k in prefix_queues.get(prefix, []) if k not in used_keys]
            if not candidates:
                raise ValueError(f"Could not find matching weight group for layer '{layer.name}'")
            key = candidates[0]
            layer_to_key[layer.name] = key
            used_keys.add(key)

        if used_keys != nonempty_keys:
            raise ValueError(f"Unconsumed weight groups in '{weights_path}': {nonempty_keys - used_keys}")

        for layer in model.layers:
            if not layer.weights:
                continue
            vars_grp = h5_layers[layer_to_key[layer.name]]['vars']
            if len(vars_grp) != len(layer.weights):
                raise ValueError(
                    f"Layer '{layer.name}' expected {len(layer.weights)} variables, "
                    f"found {len(vars_grp)}"
                )
            arrays = []
            for i, w in enumerate(layer.weights):
                arr = vars_grp[str(i)][()]
                if tuple(arr.shape) != tuple(w.shape):
                    raise ValueError(
                        f"Shape mismatch for '{layer.name}' variable {i}: "
                        f"expected {tuple(w.shape)}, got {tuple(arr.shape)}"
                    )
                arrays.append(arr.astype(w.dtype.as_numpy_dtype))
            layer.set_weights(arrays)


def build_efficientnet_classifier(num_classes, weights_path):
    """Build EfficientNetB0 classifier matching training architecture and load weights."""
    base_model = EfficientNetB0(
        weights='imagenet',
        include_top=False,
        input_shape=(224, 224, 3)
    )
    base_model.trainable = False

    x = GlobalAveragePooling2D()(base_model.output)
    x = Dense(128, activation='relu')(x)
    output = Dense(num_classes, activation='softmax')(x)

    model = Model(inputs=base_model.input, outputs=output)
    load_keras3_weights(model, weights_path)
    return model


print("Loading AI model...")
tomato_model = build_efficientnet_classifier(4, TOMATO_WEIGHTS_PATH)
print("AI Model Loaded Successfully")


def predict_disease_image(model, file_storage, class_labels):
    """Run EfficientNetB0 disease prediction on an uploaded image file safely."""
    suffix = os.path.splitext(file_storage.filename or "upload.jpg")[1] or ".jpg"
    tmp = tempfile.NamedTemporaryFile(delete=False, suffix=suffix)
    temp_path = tmp.name
    tmp.close()
    try:
        file_storage.save(temp_path)
        img = image.load_img(temp_path, target_size=(224, 224))
        img_array = image.img_to_array(img)
        img_array = np.expand_dims(img_array, axis=0)
        img_array = preprocess_input(img_array)

        prediction = model.predict(img_array, verbose=0)
        predicted_index = int(np.argmax(prediction))
        confidence = round(float(np.max(prediction) * 100), 2)
        disease = class_labels[predicted_index]
        return disease, confidence
    finally:
        if os.path.exists(temp_path):
            os.remove(temp_path)
