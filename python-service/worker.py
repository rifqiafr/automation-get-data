import redis
import json
import time
import requests
from playwright.sync_api import sync_playwright

# Konfigurasi
REDIS_HOST = '127.0.0.1'
REDIS_PORT = 6379
QUEUE_NAME = 'scroll_queue'
BACKEND_CALLBACK_URL = 'http://127.0.0.1:8000/api/internal/jobs/{}/callback'

# Koneksi ke Redis
try:
    r = redis.Redis(host=REDIS_HOST, port=REDIS_PORT, db=0, decode_responses=True)
    print("Berhasil terhubung ke Redis. Menunggu antrean pekerjaan...")
except Exception as e:
    print(f"Gagal terhubung ke Redis: {e}")
    exit(1)

def process_job(job_id, duration):
    print(f"\nMemproses Job ID: {job_id} selama {duration} detik...")
    video_results = []
    actual_duration = 0
    status = 'completed'
    
    start_time = time.time()
    
    try:
        with sync_playwright() as p:
            # headless=False agar browser terlihat saat berjalan
            browser = p.chromium.launch(headless=False) 
            
            # Tambahkan konteks User-Agent agar tidak terdeteksi sebagai bot
            context = browser.new_context(
                user_agent="Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
            )
            page = context.new_page()
            
            print("Membuka YouTube Shorts...")
            page.goto('https://www.youtube.com/shorts', wait_until="domcontentloaded", timeout=60000)
            
            # Beri jeda lebih lama di awal agar video pertama dan judulnya termuat sempurna
            time.sleep(5) 
            
            while True:
                current_time = time.time()
                elapsed = current_time - start_time
                
                # Hentikan loop jika durasi sudah tercapai
                if elapsed >= duration:
                    break
                
                current_url = page.url
                # Menarik judul dari halaman dan membersihkan teks bawaan YouTube
                current_title = page.title().replace(" - YouTube", "")
                
                if current_url not in [v['url'] for v in video_results]:
                    # Memasukkan URL, Judul, dan Timestamp ke dalam data
                    video_results.append({
                        "url": current_url,
                        "title": current_title,
                        "timestamp": int(elapsed)
                    })
                    print(f"[{int(elapsed)}s] Menonton: {current_title} ({current_url})")
                
                # Simulasi menekan tombol panah bawah di keyboard
                page.keyboard.press("ArrowDown")
                
                # Jeda sebelum loop mengulang agar halaman sempat memuat video selanjutnya
                time.sleep(3) 
                
            actual_duration = int(time.time() - start_time)
            browser.close()
            print(f"Proses scroll selesai. Durasi aktual: {actual_duration} detik.")
            
    except Exception as e:
        print(f"Terjadi kesalahan saat scroll: {e}")
        status = 'failed'
    
    send_callback(job_id, status, actual_duration, video_results)

def send_callback(job_id, status, actual_duration, video_results):
    url = BACKEND_CALLBACK_URL.format(job_id)
    payload = {
        "status": status,
        "actual_duration": actual_duration,
        "video_results": json.dumps(video_results)
    }
    
    try:
        response = requests.post(url, json=payload)
        if response.status_code == 200:
            print(f"Berhasil mengirim status '{status}' ke backend.")
        else:
            print(f"Gagal mengirim callback. Status code: {response.status_code}")
    except Exception as e:
        print(f"Error saat mengirim webhook: {e}")

# Main Loop: Terus berjalan dan mendengarkan Queue
if __name__ == '__main__':
    while True:
        try:
            queue_data = r.blpop(QUEUE_NAME, timeout=5)
            
            if queue_data:
                payload = json.loads(queue_data[1])
                job_id = payload.get('job_id')
                
                # Mengubah durasi menjadi integer untuk mencegah error perbandingan waktu
                duration = int(payload.get('durasi', 15))
                
                if job_id and duration:
                    process_job(job_id, duration)
                    
        except json.JSONDecodeError:
            print("Menerima data yang bukan format JSON.")
        except Exception as e:
            # Sembunyikan pesan timeout bawaan socket agar terminal tetap bersih
            if "Timeout reading from socket" not in str(e):
                print(f"Error pada loop utama worker: {e}")
            time.sleep(1)