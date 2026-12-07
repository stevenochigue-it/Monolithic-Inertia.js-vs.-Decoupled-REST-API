<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Event;
use Illuminate\Http\Request;

class EventController extends Controller
{
    // GET: Display all events
    public function index()
    {
        $events = Event::all();

        return response()->json($events, 200);
    }

    // POST: Create a new event
    public function store(Request $request)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'venue' => 'required|string|max:255',
            'event_date' => 'required|date',
            'description' => 'required|string',
        ]);

        $event = Event::create($validated);

        return response()->json($event, 201);
    }

    // GET: Display one event
    public function show(Event $event)
    {
        return response()->json($event, 200);
    }

    // PUT: Update an event
    public function update(Request $request, Event $event)
    {
        $validated = $request->validate([
            'title' => 'required|string|max:255',
            'venue' => 'required|string|max:255',
            'event_date' => 'required|date',
            'description' => 'required|string',
        ]);

        $event->update($validated);

        return response()->json($event, 200);
    }

    // DELETE: Remove an event
    public function destroy(Event $event)
    {
        $event->delete();

        return response()->json([
            'message' => 'Event deleted successfully.'
        ], 200);
    }
}
