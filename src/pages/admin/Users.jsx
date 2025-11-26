import React from 'react';
import {
    GridComponent, ColumnsDirective, ColumnDirective, Page, Inject, Toolbar, Sort, Filter, ExcelExport, PdfExport
} from '@syncfusion/ej2-react-grids';

export default function AdminUsers() {
    const usersData = [
        { UserID: 1, Name: "Shaun Stephenson", Email: "shaun@example.com", Phone: "555-1234", Group: "Monday Men's ENGLISH" },
        { UserID: 2, Name: "Jane Doe", Email: "jane@example.com", Phone: "555-5678", Group: "Tuesday Women's ENGLISH" },
    ];

    const toolbarOptions = ['Search', 'ExcelExport', 'PdfExport'];
    let grid;

    const toolbarClick = (args) => {
        if (grid) {
            if (args.item.id.includes('excelexport')) {
                grid.excelExport();
            }
            if (args.item.id.includes('pdfexport')) {
                grid.pdfExport();
            }
        }
    };

    return (
        <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-6">Manage Users</h1>

            <div className="bg-white p-6 rounded-lg shadow">
                <GridComponent
                    id='grid'
                    ref={g => grid = g}
                    dataSource={usersData}
                    allowPaging={true}
                    pageSettings={{ pageSize: 10 }}
                    toolbar={toolbarOptions}
                    allowSorting={true}
                    allowFiltering={true}
                    allowExcelExport={true}
                    allowPdfExport={true}
                    toolbarClick={toolbarClick}
                >
                    <ColumnsDirective>
                        <ColumnDirective field='UserID' headerText='ID' width='70' textAlign='Right' />
                        <ColumnDirective field='Name' headerText='Name' width='150' />
                        <ColumnDirective field='Email' headerText='Email' width='200' />
                        <ColumnDirective field='Phone' headerText='Phone' width='120' />
                        <ColumnDirective field='Group' headerText='Signed Up Group' width='200' />
                    </ColumnsDirective>
                    <Inject services={[Page, Toolbar, Sort, Filter, ExcelExport, PdfExport]} />
                </GridComponent>
            </div>
        </div>
    );
}
