import { Component, ViewEncapsulation } from '@angular/core';
import { BryntumCoreModule } from '@bryntum/core-angular-community';
import { BryntumSchedulerModule } from '@bryntum/scheduler-angular-community';
import { schedulerProps } from './demo.config';

@Component({
    selector      : 'app-root',
    imports       : [BryntumCoreModule, BryntumSchedulerModule],
    templateUrl   : './app.html',
    styleUrl      : './app.scss',
    encapsulation : ViewEncapsulation.None
})
export class App {
    protected readonly schedulerProps = schedulerProps;
}
