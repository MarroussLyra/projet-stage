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
        // php artisan make:migration create_project_briefs_table
Schema::create('project_briefs', function (Blueprint $table) {
    $table->id();
    $table->foreignId('project_id')->constrained('projects')->onDelete('cascade');
    // Infos générales
    $table->string('project_type')->nullable(); // site web, app mobile, etc.
    $table->text('objectives')->nullable();
    $table->text('target_audience')->nullable();
    // Technique
    $table->json('technologies')->nullable(); // ["React", "Laravel"]
    $table->text('technical_requirements')->nullable();
    $table->text('integrations')->nullable();
    // Design
    $table->text('design_preferences')->nullable();
    $table->json('reference_links')->nullable();
    $table->string('color_palette')->nullable();
    // Budget & délais
    $table->decimal('budget', 10, 2)->nullable();
    $table->text('budget_notes')->nullable();
    // Concurrents & inspiration
    $table->text('competitors')->nullable();
    $table->text('inspirations')->nullable();
    // Statut du brief
    $table->enum('status', ['draft', 'submitted', 'validated'])->default('draft');
    $table->timestamp('submitted_at')->nullable();
    $table->timestamp('validated_at')->nullable();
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
