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
    Schema::table('users', function (Blueprint $table) {
        $table->enum('role', ['student', 'lecturer', 'admin'])->default('student')->after('email');
        $table->string('student_index')->nullable()->unique()->after('role'); // e.g., NSBM/CS/26/001
        $table->string('batch')->default('26.1')->after('student_index');
    });
}

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('users', function (Blueprint $table) {
            //
        });
    }
};
