import google.generativeai as genai

genai.configure(api_key="AIzaSyArwETC3QE9LJySUJ5eGs0qgGOu-EDjMFw")

models = genai.list_models()

for model in models:
    print(model.name)