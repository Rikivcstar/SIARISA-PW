<?php

declare(strict_types=1);

namespace App\Notifications;

use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Notification;

class SiarisaDatabaseNotification extends Notification
{
    use Queueable;

    public function __construct(
        public string $title,
        public string $message,
        public string $url = '/dashboard',
        public string $category = 'system',
        public string $tone = 'info',
    ) {}

    /** @return array<int, string> */
    public function via(object $notifiable): array
    {
        return ['database'];
    }

    /** @return array<string, string> */
    public function toDatabase(object $notifiable): array
    {
        return [
            'title'    => $this->title,
            'message'  => $this->message,
            'url'      => $this->url,
            'category' => $this->category,
            'tone'     => $this->tone,
        ];
    }
}
