<?php

namespace App\Http\Controllers;

use App\Models\ScrollJob;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Redis;
use Illuminate\Support\Facades\Validator;

class JobController extends Controller
{
    // Endpoint untuk Frontend: Submit durasi scroll
    public function submitJob(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'durasi' => 'required|integer|min:10', // Minimal 10 detik
        ]);

        if ($validator->fails()) {
            return response()->json([
                'status' => 'error',
                'message' => 'Validasi gagal',
                'errors' => $validator->errors()
            ], 422);
        }

        // 1. Simpan ke Database
        $job = ScrollJob::create([
            'user_id' => auth()->id(),
            'status' => 'pending',
            'requested_duration' => $request->durasi
        ]);

        // 2. Push ke Redis Queue (List) agar bisa dikonsumsi Python
        $payload = json_encode([
            'job_id' => $job->id,
            'durasi' => $job->requested_duration
        ]);
        
        // Push ke list bernama 'scroll_queue'
        Redis::rpush('scroll_queue', $payload);

        return response()->json([
            'status' => 'success',
            'message' => 'Request scroll berhasil dikirim ke antrean',
            'data' => $job
        ], 201);
    }

    // Endpoint untuk Frontend: Ambil riwayat dengan paginasi (Nilai Tambah)
    public function getHistory()
    {
        $jobs = ScrollJob::where('user_id', auth()->id())
            ->orderBy('created_at', 'desc')
            ->paginate(10); // Menampilkan 10 data per halaman

        return response()->json([
            'status' => 'success',
            'data' => $jobs
        ]);
    }

    // Endpoint Webhook/Callback untuk Python: Menyimpan hasil akhir ke Database
    public function pythonCallback(Request $request, $id)
    {
        $job = ScrollJob::find($id);

        if (!$job) {
            return response()->json([
                'status' => 'error', 
                'message' => 'Job tidak ditemukan'
            ], 404);
        }

        $job->update([
            'status' => $request->status, // 'completed' atau 'failed'
            'actual_duration' => $request->actual_duration,
            'video_results' => $request->video_results, // JSON array
            'completed_at' => now(),
        ]);

        return response()->json([
            'status' => 'success', 
            'message' => 'Hasil job berhasil disimpan'
        ]);
    }
}