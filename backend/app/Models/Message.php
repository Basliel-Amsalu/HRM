<?php
namespace App\Models;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
class Message extends Model {
    use HasUuids;
    protected $fillable = ['channel_id', 'user_id', 'content'];
    public function user() { return $this->belongsTo(User::class); }
    public function channel() { return $this->belongsTo(Channel::class); }
}
