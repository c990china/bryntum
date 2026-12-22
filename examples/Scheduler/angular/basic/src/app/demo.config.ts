import type { BryntumSchedulerProps } from '@bryntum/scheduler-angular-community';
import { events, resources } from './lib/data';

export const schedulerProps = {


    resources,
    events,
    startDate        : new Date(2027, 0, 3, 6),
    endDate          : new Date(2027, 0, 3, 20),
    viewPreset       : 'hourAndDay',
    rowHeight        : 50,
    barMargin        : 5,
    multiEventSelect : true,

    columns : [
        {
            type  : 'column',
            text  : 'Name',
            field : 'name',
            width : 250
        }
    ]
} satisfies BryntumSchedulerProps;
