<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;

class SetPermissionTeam
{
    public function handle(Request $request, Closure $next)
    {
        setPermissionsTeamId($request->user()?->organization_id);

        return $next($request);
    }
}
