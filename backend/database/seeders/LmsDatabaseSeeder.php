<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use App\Models\User;
use App\Models\CourseModule;
use App\Models\ModuleWeek;
use App\Models\Announcement;

class LmsDatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::create([
            'name' => 'NSBM CS Admin',
            'email' => 'admin@nsbm.ac.lk',
            'password' => Hash::make('password123'),
            'role' => 'admin',
        ]);

        $lecturer = User::create([
            'name' => 'Dr. Kasun Perera',
            'email' => 'kasun.p@nsbm.ac.lk',
            'password' => Hash::make('password123'),
            'role' => 'lecturer',
        ]);

        User::create([
            'name' => 'Manjula Prasad',
            'email' => 'manjula@students.nsbm.ac.lk',
            'password' => Hash::make('password123'),
            'role' => 'student',
            'student_index' => 'NSBM/CS/26/001',
            'batch' => '26.1',
        ]);

        $modules = [
            ['code' => 'CS101', 'title' => 'Introduction to Computer Science', 'semester' => 1, 'credits' => 3],
            ['code' => 'CS102', 'title' => 'Mathematics for Computing', 'semester' => 1, 'credits' => 3],
            ['code' => 'CS103', 'title' => 'Fundamentals of Artificial Intelligence', 'semester' => 1, 'credits' => 3],
            ['code' => 'CS104', 'title' => 'Programming Fundamentals', 'semester' => 1, 'credits' => 4],
            ['code' => 'CS105', 'title' => 'Personal Development and Communication Skills', 'semester' => 1, 'credits' => 2],
            ['code' => 'CS106', 'title' => 'Database Management Systems', 'semester' => 1, 'credits' => 3],
            ['code' => 'CS107', 'title' => 'Algorithms and Data Structures', 'semester' => 2, 'credits' => 4],
            ['code' => 'CS108', 'title' => 'IT Solutions Architecture', 'semester' => 2, 'credits' => 3],
            ['code' => 'CS109', 'title' => 'Web and Mobile Development', 'semester' => 2, 'credits' => 4],
            ['code' => 'CS110', 'title' => 'Fundamentals of Data Communication and Security', 'semester' => 2, 'credits' => 3],
            ['code' => 'CS111', 'title' => 'Object-Oriented Programming with Java', 'semester' => 2, 'credits' => 4],
        ];

        foreach ($modules as $mod) {
            $created = CourseModule::create([
                'code' => $mod['code'],
                'title' => $mod['title'],
                'semester' => $mod['semester'],
                'credits' => $mod['credits'],
                'description' => "Official NSBM Green University Year 1 BSc (Hons) in Computer Science coursework, lecture slides, lab sheets, and continuous assessments for {$mod['title']}.",
                'lecturer_id' => $lecturer->id,
            ]);

            ModuleWeek::create([
                'course_module_id' => $created->id,
                'week_number' => 1,
                'topic_title' => 'Week 01: Module Overview & Core Foundations',
                'summary' => 'Introduction to module learning outcomes, assessment breakdown, and lab environment setup.',
            ]);
        }

        Announcement::create([
            'course_module_id' => null,
            'author_id' => $admin->id,
            'title' => 'Welcome to NSBM CS Year 1 LMS',
            'body' => 'All 11 Year 1 Computer Science modules are now active. Check your module workspaces weekly for lecture notes and assignment deadlines.',
        ]);
    }
}