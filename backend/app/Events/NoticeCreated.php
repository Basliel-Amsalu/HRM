<?php

namespace App\Events;

use App\Models\Notice;
use Illuminate\Broadcasting\PrivateChannel;
use Illuminate\Contracts\Broadcasting\ShouldBroadcastNow;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class NoticeCreated implements ShouldBroadcastNow
{
    use Dispatchable, SerializesModels;

    public function __construct(public Notice $notice)
    {
        $this->notice->loadMissing('author:id,first_name,last_name');
    }

    public function broadcastOn(): array
    {
        return [
            new PrivateChannel('organization.'.$this->notice->organization_id),
        ];
    }

    public function broadcastAs(): string
    {
        return 'NoticeCreated';
    }

    public function broadcastWith(): array
    {
        return [
            'notice' => $this->notice,
        ];
    }
}
