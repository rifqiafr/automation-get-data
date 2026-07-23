<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
{
    Schema::create('scroll_jobs', function (Blueprint $table) {
        $table->id();
        $table->foreignId('user_id')->constrained()->onDelete('cascade');
        $table->enum('status', ['pending', 'processing', 'completed', 'failed'])->default('pending');
        $table->integer('requested_duration'); // durasi yang diminta dari frontend
        $table->integer('actual_duration')->nullable(); // durasi riil dari python
        $table->json('video_results')->nullable(); // menyimpan list video
        $table->timestamp('completed_at')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('scroll_jobs');
    }
};
