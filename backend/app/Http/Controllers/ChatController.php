<?php
namespace App\Http\Controllers;
use App\Models\Channel;
use App\Models\Message;
use Illuminate\Http\Request;
class ChatController extends Controller {
    public function getChannels() {
        return Channel::where('organization_id', auth()->user()->organization_id)->get();
    }
    public function sendMessage(Request $request, $channelId) {
        $request->validate(['content' => 'required|string']);
        $message = Message::create([
            'channel_id' => $channelId,
            'user_id' => auth()->id(),
            'content' => $request->content
        ]);
        return $message->load('user:id,first_name,last_name');
    }
}
