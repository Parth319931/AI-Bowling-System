import requests

url = "http://127.0.0.1:9000/analyze"
files = {"file": open("utils.py", "rb")}
response = requests.post(url, files=files)
print(response.json())
