<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\App;
use Symfony\Component\HttpFoundation\Response;

class SetLocale
{
    /**
     * Handle an incoming request.
     *
     * @param  \Closure(\Illuminate\Http\Request): (\Symfony\Component\HttpFoundation\Response)  $next
     */
    public function handle(Request $request, Closure $next): Response
    {
        $locale = $request->header('Accept-Language', 'vi');

        // Handle common formats like 'en-US' or 'ja,en-US;q=0.9'
        $availableLocales = ['en', 'ja', 'vi'];
        $parsedLocale = substr($locale, 0, 2);

        if (in_array($parsedLocale, $availableLocales)) {
            App::setLocale($parsedLocale);
        } else {
            App::setLocale('vi'); // Default to Vietnamese if not matched
        }

        return $next($request);
    }
}
