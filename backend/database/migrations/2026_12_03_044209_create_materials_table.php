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
    Schema::create('materials', function (Blueprint $table) {
        $table->id();
        $table->foreignId('module_week_id')->constrained()->cascadeOnDelete();
        $table->string('title');
        $table->enum('type', ['pdf', 'slides', 'code', 'video_link'])->default('pdf');
        $table->string('file_path')->nullable();
        $table->string('external_url')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('materials');
    }
};
