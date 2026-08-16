"""
下载 OpenCV.js 到本地 lib/ 目录（国内镜像优先）
首次运行时由 启动.bat 自动调用，之后断网也能用。
"""
import os
import sys
import urllib.request
import ssl

HERE = os.path.dirname(os.path.abspath(__file__))
LIB_DIR = os.path.join(HERE, "lib")
TARGET = os.path.join(LIB_DIR, "opencv.js")

MIRRORS = [
    "https://cdn.bootcdn.net/ajax/libs/opencv.js/4.9.0/opencv.js",
    "https://cdn.jsdelivr.net/npm/@techstark/opencv-js@4.9.0-release.2/dist/opencv.js",
    "https://unpkg.com/@techstark/opencv-js@4.9.0-release.2/dist/opencv.js",
    "https://docs.opencv.org/4.9.0/opencv.js",
]


def already_downloaded():
    return os.path.exists(TARGET) and os.path.getsize(TARGET) > 1_000_000


def download():
    if already_downloaded():
        print(f"[OK] OpenCV.js 已存在: {TARGET}")
        return True

    os.makedirs(LIB_DIR, exist_ok=True)
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE

    for url in MIRRORS:
        print(f"[..] 尝试下载: {url}")
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"})
            with urllib.request.urlopen(req, timeout=30, context=ctx) as resp:
                data = resp.read()
            if len(data) < 1_000_000:
                print(f"[!] 文件太小 ({len(data)} 字节)，可能不是正确的 opencv.js")
                continue
            with open(TARGET, "wb") as f:
                f.write(data)
            print(f"[OK] 下载完成，大小 {len(data)/1024/1024:.1f} MB")
            return True
        except Exception as e:
            print(f"[!] 失败: {e}")

    print("[X] 所有镜像都下载失败。")
    print("    请手动从以下任一地址下载 opencv.js，放到 lib/opencv.js：")
    for u in MIRRORS:
        print(f"    - {u}")
    return False


if __name__ == "__main__":
    ok = download()
    sys.exit(0 if ok else 1)
