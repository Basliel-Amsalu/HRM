<?php

use App\Models\Channel;
use Illuminate\Support\Facades\Broadcast;

Broadcast::channel('organization.{organizationId}', function ($user, string $organizationId) {
    return $user->organization_id === $organizationId;
});

Broadcast::channel('channel.{channelId}', function ($user, string $channelId) {
    return Channel::where('id', $channelId)
        ->where('organization_id', $user->organization_id)
        ->exists();
});
