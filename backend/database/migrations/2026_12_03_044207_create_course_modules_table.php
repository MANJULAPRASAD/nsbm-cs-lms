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
    Schema::create('course_modules', function (Blueprint $table) {
        $table->id();
        $table->string('code')->unique(); // e.g., CS101
        $table->string('title');
        $table->integer('semester')->default(1);
        $table->integer('credits')->default(3);
        $table->text('description')->nullable();
        $table->foreignId('lecturer_id')->nullable()->constrained('users')->nullOnDelete();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('course_modules');
    }
};
