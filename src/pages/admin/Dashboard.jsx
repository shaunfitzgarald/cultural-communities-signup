import React from 'react';
import {
    AccumulationChartComponent, AccumulationSeriesCollectionDirective, AccumulationSeriesDirective,
    Inject, AccumulationLegend, PieSeries, AccumulationTooltip, AccumulationDataLabel,
    ChartComponent, SeriesCollectionDirective, SeriesDirective, ColumnSeries, Category, Tooltip, Legend
} from '@syncfusion/ej2-react-charts';

export default function AdminDashboard() {
    // Mock Data - Replace with real Firestore data
    const pieData = [
        { x: 'English', y: 45, text: '45%' },
        { x: 'Spanish', y: 25, text: '25%' },
        { x: 'Japanese', y: 30, text: '30%' },
    ];

    const barData = [
        { x: 'Mon Men', y: 12 },
        { x: 'Mon Women', y: 15 },
        { x: 'Tue Women', y: 15 },
        { x: 'Wed Men', y: 8 },
    ];

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-900">Dashboard Overview</h1>

            <div className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {/* Metric Cards */}
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Signups</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">124</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Total Users</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">89</dd>
                    </div>
                </div>
                <div className="bg-white overflow-hidden shadow rounded-lg">
                    <div className="px-4 py-5 sm:p-6">
                        <dt className="text-sm font-medium text-gray-500 truncate">Groups Full</dt>
                        <dd className="mt-1 text-3xl font-semibold text-gray-900">3</dd>
                    </div>
                </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-2">
                {/* Charts */}
                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Signups by Language</h3>
                    <AccumulationChartComponent id='pie-chart' enableSmartLabels={true}>
                        <Inject services={[AccumulationLegend, PieSeries, AccumulationTooltip, AccumulationDataLabel]} />
                        <AccumulationSeriesCollectionDirective>
                            <AccumulationSeriesDirective dataSource={pieData} xName='x' yName='y' innerRadius='40%' startAngle={0} endAngle={360} radius='70%' explode={true} explodeOffset='10%' explodeIndex={0} dataLabel={{ visible: true, name: 'text', position: 'Outside' }}>
                            </AccumulationSeriesDirective>
                        </AccumulationSeriesCollectionDirective>
                    </AccumulationChartComponent>
                </div>

                <div className="bg-white p-6 rounded-lg shadow">
                    <h3 className="text-lg font-medium text-gray-900 mb-4">Signups by Group</h3>
                    <ChartComponent id='bar-chart' primaryXAxis={{ valueType: 'Category', title: 'Group' }} primaryYAxis={{ title: 'Signups' }} tooltip={{ enable: true }}>
                        <Inject services={[ColumnSeries, Category, Tooltip, Legend]} />
                        <SeriesCollectionDirective>
                            <SeriesDirective dataSource={barData} xName='x' yName='y' type='Column' name='Signups'>
                            </SeriesDirective>
                        </SeriesCollectionDirective>
                    </ChartComponent>
                </div>
            </div>
        </div>
    );
}
