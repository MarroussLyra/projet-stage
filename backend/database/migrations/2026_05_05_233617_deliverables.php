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
       // php artisan make:migration create_deliverables_table
Schema::create('deliverables', function (Blueprint $table) {
    $table->id();
    $table->foreignId('project_id')->constrained()->onDelete('cascade');
    $table->foreignId('task_id')->nullable()->constrained()->onDelete('set null');
    $table->foreignId('uploaded_by')->constrained('users')->onDelete('cascade');
    $table->string('title');
    $table->text('description')->nullable();
    $table->string('file_path');
    $table->string('file_name');
    $table->string('file_type'); // pdf, image, figma, zip...
    $table->bigInteger('file_size')->nullable();
    $table->enum('status', [
        'pending',   // en attente de validation
        'approved',  // validé par le client
        'rejected',  // refusé
        'revision'   // révision demandée
    ])->default('pending');
    $table->text('client_feedback')->nullable();
    $table->timestamp('reviewed_at')->nullable();
    $table->foreignId('reviewed_by')->nullable()->constrained('users')->onDelete('set null');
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
