<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ScrollJob extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'requested_duration',
        'status',
        'actual_duration',
        'video_results',
        'completed_at', // Tambahkan baris ini
    ];
}