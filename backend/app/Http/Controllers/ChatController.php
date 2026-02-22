<?php
namespace App\Http\Controllers;
use App\Models\Channel;
use App\Models\Message;
use Illuminate\Http\Request;
class ChatController extends Controller {
    public function getChannels() {
        return Channel::where('organization_id', auth()->user()->organization_id)->get();
    }
}
