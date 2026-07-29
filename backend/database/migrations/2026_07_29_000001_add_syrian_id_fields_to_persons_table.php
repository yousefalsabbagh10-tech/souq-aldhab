<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('persons', function (Blueprint $table) {
            $table->string('birth_place')->nullable()->after('birth_date');
            $table->string('registry_office')->nullable()->after('birth_place');
            $table->string('registry_number')->nullable()->after('registry_office');
            $table->string('gender')->nullable()->after('registry_number');
            $table->string('face_color')->nullable()->after('gender');
            $table->string('eye_color')->nullable()->after('face_color');
            $table->string('distinctive_marks')->nullable()->after('eye_color');
            $table->date('issue_date')->nullable()->after('distinctive_marks');
        });
    }

    public function down(): void
    {
        Schema::table('persons', function (Blueprint $table) {
            $table->dropColumn([
                'birth_place',
                'registry_office',
                'registry_number',
                'gender',
                'face_color',
                'eye_color',
                'distinctive_marks',
                'issue_date',
            ]);
        });
    }
};
