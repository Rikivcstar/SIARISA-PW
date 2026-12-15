<?php

declare(strict_types=1);

namespace App\Enums;

enum PklPlacementStage: string
{
    case PendingHeadmaster = 'pending_headmaster';
    case Approved = 'approved';
    case Rejected = 'rejected';
}
