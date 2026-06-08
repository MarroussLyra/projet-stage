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
        // php artisan make:migration create_meetings_table
Schema::create('meetings', function (Blueprint $table) {
    $table->id();
    $table->foreignId('project_id')->constrained()->onDelete('cascade');
    $table->foreignId('created_by')->constrained('users')->onDelete('cascade');
    $table->string('title');
    $table->text('agenda')->nullable();
    $table->dateTime('scheduled_at');
    $table->integer('duration_minutes')->default(60);
    $table->string('location')->nullable(); // lien Zoom, Google Meet, adresse
    $table->enum('status', ['scheduled', 'in_progress', 'completed', 'cancelled'])->default('scheduled');
    $table->text('notes')->nullable();        // ordre du jour
    $table->text('summary')->nullable();      // compte-rendu (peut être généré par IA)
    $table->json('participants')->nullable(); // IDs des participants
    $table->timestamps();
});
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        //
    }
};
