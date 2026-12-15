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
    Schema::create('module_weeks', function (Blueprint $table) {
        $table->id();
        $table->foreignId('course_module_id')->constrained()->cascadeOnDelete();
        $table->integer('week_number');
        $table->string('topic_title');
        $table->text('summary')->nullable();
        $table->timestamps();
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('module_weeks');
    }
};
