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
       Schema::create('projects', function (Blueprint $table) {
    $table->id();
    $table->string('name');
    $table->text('description')->nullable();
    $table->enum('status', [
        'brief',        
        'planning',     
        'in_progress',  
        'review',       
        'delivered',    
        'archived'      
    ])->default('brief');
    $table->enum('priority', ['low', 'medium', 'high'])->default('medium');
    $table->date('start_date')->nullable();
    $table->date('deadline')->nullable();
    $table->integer('progress')->default(0); // 0-100%
    $table->foreignId('client_id')->constrained('users')->onDelete('cascade');
    $table->foreignId('manager_id')->constrained('users')->onDelete('cascade');
    $table->timestamps();
    $table->softDeletes();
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
