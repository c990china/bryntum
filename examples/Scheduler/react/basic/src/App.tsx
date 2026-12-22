import { BryntumDemoHeader } from '@bryntum/core-react-community';
import { BryntumScheduler } from '@bryntum/scheduler-react-community';
import { schedulerProps } from './DemoConfig';

import './App.scss';

const App = () => {
    return (
        <>
            {/* BryntumDemoHeader component is used for Bryntum example styling only and can be removed */}
            <BryntumDemoHeader />
            <BryntumScheduler {...schedulerProps} />
        </>
    );
};

export default App;
