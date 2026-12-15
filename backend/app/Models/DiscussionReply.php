<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DiscussionReply extends Model
{
    use HasFactory;

    protected $fillable = [
        'module_discussion_id',
        'user_id',
        'body',
    ];

    public function discussion()
    {
        return $this->belongsTo(ModuleDiscussion::class, 'module_discussion_id');
    }

    public function author()
    {
        return $this->belongsTo(User::class, 'user_id');
    }
}