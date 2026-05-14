<?php
namespace App\Http\Controllers;
use App\Models\Channel;
use App\Models\Message;
use App\Events\MessageSent;
use Illuminate\Http\Request;
class ChatController extends Controller {
    public function getChannels() {
        return Channel::where('organization_id', auth()->user()->organization_id)->get();
    }
    public function getMessages($channelId) {
        Channel::where('organization_id', auth()->user()->organization_id)->findOrFail($channelId);

        return Message::where('channel_id', $channelId)
            ->with('user:id,first_name,last_name')
            ->oldest()
            ->get();
    }
    public function sendMessage(Request $request, $channelId) {
        $request->validate(['content' => 'required|string']);
        Channel::where('organization_id', auth()->user()->organization_id)->findOrFail($channelId);

        $message = Message::create([
            'channel_id' => $channelId,
            'user_id' => auth()->id(),
            'content' => $request->content
        ]);
        $message->load('user:id,first_name,last_name');

        broadcast(new MessageSent($message))->toOthers();

        return $message;
    }
}
