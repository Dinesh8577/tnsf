// import env from "./env";
import ExcelJS from 'exceljs';
import pdfMake from "pdfmake/build/pdfmake";
import pdfFonts from "pdfmake/build/vfs_fonts";
import { TDocumentDefinitions } from "pdfmake/interfaces"; 

export const getAccessToken = () => {
    const defaultToken = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJfaWQiOiI2NmY1NGJmNGNmN2FmNGY1MWE0MzU1MjYiLCJlbWFpbCI6InBhZG1hZ2lyaXNoQGFwc2lsYWJzLmNvbSIsImlhdCI6MTcyNzQxNTc3N30.nkefJnX5HouuqxWLJcDDza5Hcy09kLJ2KsFU75BHonw";
    const auth = sessionStorage.getItem("AUTHDATA")
    if (auth) {
        return JSON.parse(auth).token
    } else {
        return defaultToken;
    }
}

export const isInt32 = (value: any) => {
    return Number.isInteger(value) &&
        value >= -2147483648 &&
        value <= 2147483647;
}

export const toInt32 = (value: any) => {
    if (value > 2147483647) {
        value = value % 2147483648;
    }
    if (value < -2147483648) {
        value = value + 4294967296;
    }
    return value | 0;
}

export const getRenewalTimeBeforeExpiry = (value: any) => {
    const time = (Number(value) - (Number(process.env.RENEWAL_TIME_BEFORE_EXPIRY) * 60))
    return Number(time);
}

export const getCurrentTime = () => {
    const time = Math.floor(Date.now() / 1000)
    return Number(time);
}

export const getIsValidSession = (auth: any) => {
    const user = sessionStorage.getItem("AUTHDATA")
    const currentTime = getCurrentTime()
    if (user) {
        const authUser = JSON.parse(user)
        if (authUser) {
            if (currentTime < authUser?.tokenExpiry) {
                return authUser
            } else if (currentTime >= authUser?.tokenExpiry) {
                return null
            }
        }
    }
}

export const createDate = (value: any) => {
    const dateObject = new Date(value);
    if (isNaN(dateObject.getTime())) {
        return 'Invalid Date'; 
    }
    const dd = dateObject.getDate();
    const ddFormat = dd < 10 ? `0${dd}` : dd;
    const mm = dateObject.getMonth() + 1;
    const mmFormat = mm < 10 ? `0${mm}` : mm;
    const yy = dateObject.getFullYear();
    const dateFormat = `${ddFormat}-${mmFormat}-${yy}`;

    return dateFormat;
  }

  export const isAtLeast18YearsOld = (dateString:any) => {
    if (!dateString) return false;
    const today = new Date();
    const birthDate = new Date(dateString);
    const age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    const dayDiff = today.getDate() - birthDate.getDate();

    return (age > 18 || (age === 18 && (monthDiff > 0 || (monthDiff === 0 && dayDiff >= 0))));
  };

  export const GenerateXLS = async (data: any, context: string) => {
      const workbook = new ExcelJS.Workbook();
      const sheetName = context[0].toUpperCase() + context.slice(1);
      const worksheet = workbook.addWorksheet(sheetName);
      
      if (data.length > 0) {
        // Add headers
        const headers = Object.keys(data[0]);
        worksheet.columns = headers.map((header, index) => ({
          header,
          key: header,
          width: [5, 15, 18, 22, 8, 10, 5, 5, 10, 10, 10, 10][index] || 15
        }));
        
        // Add data rows
        data.forEach((row: any) => {
          worksheet.addRow(row);
        });
      }
      
      const LFileName = `${context.toLowerCase()}_${new Date().toISOString()}.xlsx`;
      const buffer = await workbook.xlsx.writeBuffer();
      const blob = new Blob([buffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = LFileName;
      a.click();
      window.URL.revokeObjectURL(url);
  }

  pdfMake.vfs = pdfFonts.vfs;

  export const GeneratePdf = (data: any, header: any, context: string) => {
    if (!data || data.length === 0) {
        return;
    }

    const headers = Object.keys(data[0]);
    const body = data.map((item: any) => headers.map((key) => item[key] || "N/A"));
    const columnWidths =
        context === "subscriptionList"
            ? [50, 80, 100, 80, 60, 70, 70, 57, 57]
            : [60, 100, 125, 60, 40, 50, 70, 60, 57, 57]; 

    const documentDefinition: any = {
        pageOrientation: "landscape" as "landscape",
        pageSize: "A4" as "A4",
        pageMargins: context === "subscriptionList" ? [10, 10, 10, 10] : [60, 20, 20, 20], 

        content: [
            { text: `TNSF - ${header}`, style: "header", alignment: "center" as "center" },
            { text: `Date: ${formatDate(new Date().toISOString())}`, style: "header", alignment: "right" as "right" },
            {
                table: {
                    headerRows: 1,
                    widths: columnWidths,
                    body: [
                        headers.map(header => ({
                            text: header,
                            fontSize: context === "subscriptionList" ? 10 : 11,
                            bold: true,
                            alignment: "center" as "center",
                        })),
                        ...body.map((row: any) =>
                            row.map((cell: any) => ({
                                text: cell,
                                fontSize: context === "subscriptionList" ? 9 : 11,
                            }))
                        ),
                    ],
                },
                layout: {
                    hLineWidth: () => 1,
                    vLineWidth: () => 1, 
                    hLineColor: () => "#000000", 
                    vLineColor: () => "#000000", 
                },
                margin: [0, 10, 0, 0] as [number, number, number, number],
            },
        ],
        styles: {
            header: {
                fontSize: 14,
                bold: true,
                margin: [0, 0, 0, 5] as [number, number, number, number],
            },
        },
        footer: (currentPage: number, pageCount: number) => ({
            text: `Page ${currentPage} of ${pageCount}`,
            alignment: "center" as "center",
            margin: [0, 10, 0, 0] as [number, number, number, number],
            fontSize: 10,
        }),
    };

    const fileName =
        context === "userList"
            ? `users_${new Date().toISOString()}.pdf`
            : `subscriptions_${new Date().toISOString()}.pdf`;

    pdfMake.createPdf(documentDefinition).download(fileName);
};


export const GenerateOptimizedPdf = (data: any, header: string, options?: {
    orientation?: 'portrait' | 'landscape';
    customFilename?: string;
    includeTimestamp?: boolean;
    customColumnWidths?: number[];
    customStyles?: any;
    autoScaling?: boolean;
    margins?: [number, number, number, number]; 
}) => {
    if (!data || data.length === 0) {
        return;
    }

    const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
    };

    const todayDate = formatDate(new Date().toISOString());
    const headers = Object.keys(data[0] || {}).filter(key => key !== 'id' && key !== '_id' && key !== '__v' && key !== 'createdAt' && key !== 'updatedAt');    
    const body = data.map((item: any) => 
        headers.map(key => {
            if (typeof item[key] === 'boolean') {
                return item[key] ? 'Yes' : 'No';
            }
            
            if (item[key] == null) {
                return 'N/A';
            }
            
            const value = item[key].toString();
            
            if (options?.autoScaling !== true && value.length > 30) {
                return value.substring(0, 27) + '...';
            }
            
            return value;
        })
    );
    const calculateColumnWidths = () => {
        const pageWidth = 841.89; // A4 landscape
        const margins = options?.margins || [10, 10, 10, 10];
        const availableWidth = pageWidth - margins[0] - margins[2];
    
        const minColWidth = 40; // At least readable
        const maxColWidth = 80; // Clamp long fields like DistrictCoordinatorName
    
        if (!Array.isArray(headers) || headers.length === 0 || !Array.isArray(data)) {
            const fallback = parseFloat((availableWidth / (headers?.length || 1)).toFixed(2));
            return headers.map(() => fallback);
        }
    
        // Estimate average lengths based on header + first 10 rows
        const avgLengths = headers.map((header) => {
            const headerLen = Math.min((header || '').toString().length, 20);
            const cellLens = data.slice(0, 10).map((item: any) => {
                const val = item?.[header];
                return Math.min(val?.toString().length || 0, 35);
            });
            const allLens = [headerLen * 2, ...cellLens];
            return allLens.reduce((sum, len) => sum + len, 0) / allLens.length;
        });
    
        const totalLength = avgLengths.reduce((sum, len) => sum + len, 0);
    
        // Proportional widths with clamping
        let rawWidths = avgLengths.map(len => {
            const proportion = len / totalLength;
            const width = availableWidth * proportion;
            return Math.max(minColWidth, Math.min(width, maxColWidth));
        });
    
        // Rescale all columns to exactly fill the available width
        const totalWidth = rawWidths.reduce((sum, w) => sum + w, 0);
        const scale = availableWidth / totalWidth;
        rawWidths = rawWidths.map(w => w * scale);
    
        // Fix drift from rounding
        const finalSum = rawWidths.reduce((sum, w) => sum + w, 0);
        const drift = availableWidth - finalSum;
        rawWidths[rawWidths.length - 1] += drift;
    
        return rawWidths;
    };
    const columnWidths = options?.customColumnWidths || calculateColumnWidths();
    const getFontSize = (columnCount: number, isLandscape: boolean) => {
        if (!isLandscape) {
            if (columnCount > 7) return { header: 8, cell: 7 };
            if (columnCount > 5) return { header: 9, cell: 8 };
            return { header: 10, cell: 9 };
        } else {
            if (columnCount > 10) return { header: 9, cell: 8 };
            if (columnCount > 7) return { header: 10, cell: 9 };
            return { header: 11, cell: 10 };
        }
    };
    
    const isLandscape = options?.orientation !== 'portrait';
    const fontSizes = getFontSize(headers.length, isLandscape);

    const margins = options?.margins || [10, 10, 10, 10];

    const documentDefinition: any = {
        pageOrientation: options?.orientation || "landscape" as "landscape", 
        pageSize: "A4" as "A4",
        pageMargins: margins,

        content: [
            { text: `TNSF - ${header}`, style: "header", alignment: "center" as "center" },
            { text: `Date: ${todayDate}`, style: "header", alignment: "right" as "right" },
            {
                table: {
                    headerRows: 1,
                    widths: columnWidths,
                    body: [
                        headers.map(header => ({
                            text: header,
                            fontSize: fontSizes.header,
                            bold: true,
                            alignment: "center" as "center",
                        })),
                        ...body.map((row: any) =>
                            row.map((cell: any) => ({
                                text: cell,
                                fontSize: fontSizes.cell,
                                noWrap: false
                            }))
                        ),
                    ],
                },
                layout: {
                    hLineWidth: () => 1,
                    vLineWidth: () => 1,
                    hLineColor: () => "#000000",
                    vLineColor: () => "#000000",
                    paddingLeft: () => 3,
                    paddingRight: () => 3,
                    paddingTop: () => 2,
                    paddingBottom: () => 2
                },
                margin: [0, 10, 0, 0] as [number, number, number, number],
            },
        ],
        styles: options?.customStyles || {
            header: {
                fontSize: 14,
                bold: true,
                margin: [0, 0, 0, 5] as [number, number, number, number],
            },
        },
        footer: (currentPage: number, pageCount: number) => ({
            text: `Page ${currentPage} of ${pageCount}`,
            alignment: "center" as "center",
            margin: [0, 10, 0, 0] as [number, number, number, number],
            fontSize: 10,
        }),
        // Control text breaking behavior for the whole document
        defaultStyle: {
            fontSize: fontSizes.cell,
            lineHeight: 1.2
        }
    };

    // Generate filename
    let fileName = options?.customFilename;
    if (!fileName) {
        const timestamp = options?.includeTimestamp !== false ?
            `_${new Date().toISOString().replace(/[:.]/g, '-').split('T')[0]}` : '';
        fileName = `${header.toLowerCase().replace(/\s+/g, '_')}${timestamp}.pdf`;
    }

    // Create and download the PDF
    pdfMake.createPdf(documentDefinition).download(fileName);
};

export const GenerateMembershipPdf = (
  data: any,
  header: string,
  options?: {
    orientation?: 'portrait' | 'landscape';
    customFilename?: string;
    includeTimestamp?: boolean;
    customColumnWidths?: number[];
    customStyles?: any;
    autoScaling?: boolean;
    margins?: [number, number, number, number];
  }
) => {
  if (!data || data.length === 0) return;

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return `${date.getDate()}/${date.getMonth() + 1}/${date.getFullYear()}`;
  };

  const todayDate = formatDate(new Date().toISOString());

  const headers = [
    "Id",
    "Name",
    "MobileNumber",
    "District",
    "City",
    "Occupation",
    "WorkLocation",
    "ResidentialAddress",
    "State",
    "PinCode",
    "Age",
    "GuardianName",
    "InterestedArea",
    "Participation",
    "isActive",
  ];

  const body = data.map((item: any) =>
    headers.map((key) => {
      if (typeof item[key] === 'boolean') return item[key] ? 'Yes' : 'No';
      if (item[key] == null) return 'N/A';

      const value = item[key].toString();

      if (options?.autoScaling !== true && value.length > 30) {
        return value.substring(0, 27) + '...';
      }

      return value;
    })
  );

  const calculateColumnWidths = () => {
    const pageWidth = 841.89; // A4 landscape
    const margins = options?.margins || [10, 10, 10, 10];
    const availableWidth = pageWidth - margins[0] - margins[2];

    const minColWidth = 40;
    const maxColWidth = 80;

    const avgLengths = headers.map((header) => {
      const headerLen = Math.min(header.length, 20);
      const cellLens = data.slice(0, 10).map((item: any) => {
        const val = item?.[header];
        return Math.min(val?.toString().length || 0, 35);
      });
      const allLens = [headerLen * 2, ...cellLens];
      return allLens.reduce((sum, len) => sum + len, 0) / allLens.length;
    });

    const totalLength = avgLengths.reduce((sum, len) => sum + len, 0);
    let rawWidths = avgLengths.map((len) => {
      const proportion = len / totalLength;
      const width = availableWidth * proportion;
      return Math.max(minColWidth, Math.min(width, maxColWidth));
    });

    const totalWidth = rawWidths.reduce((sum, w) => sum + w, 0);
    const scale = availableWidth / totalWidth;
    rawWidths = rawWidths.map((w) => w * scale);

    const finalSum = rawWidths.reduce((sum, w) => sum + w, 0);
    const drift = availableWidth - finalSum;
    rawWidths[rawWidths.length - 1] += drift;

    return rawWidths;
  };

  const columnWidths = options?.customColumnWidths || calculateColumnWidths();

  const getFontSize = (columnCount: number, isLandscape: boolean) => {
    if (!isLandscape) {
      if (columnCount > 7) return { header: 8, cell: 7 };
      if (columnCount > 5) return { header: 9, cell: 8 };
      return { header: 10, cell: 9 };
    } else {
      if (columnCount > 10) return { header: 9, cell: 8 };
      if (columnCount > 7) return { header: 10, cell: 9 };
      return { header: 11, cell: 10 };
    }
  };

  const isLandscape = options?.orientation !== 'portrait';
  const fontSizes = getFontSize(headers.length, isLandscape);

  const margins = options?.margins || [10, 10, 10, 10];

  const documentDefinition: any = {
    pageOrientation: options?.orientation || "landscape",
    pageSize: "A4",
    pageMargins: margins,
    content: [
      { text: `TNSF - ${header}`, style: "header", alignment: "center" },
      { text: `Date: ${todayDate}`, style: "header", alignment: "right" },
      {
        table: {
          headerRows: 1,
          widths: columnWidths,
          body: [
            headers.map((header) => ({
              text: header,
              fontSize: fontSizes.header,
              bold: true,
              alignment: "center",
            })),
            ...body.map((row: any) =>
              row.map((cell: any) => ({
                text: cell,
                fontSize: fontSizes.cell,
                noWrap: false,
              }))
            ),
          ],
        },
        layout: {
          hLineWidth: () => 1,
          vLineWidth: () => 1,
          hLineColor: () => "#000000",
          vLineColor: () => "#000000",
          paddingLeft: () => 3,
          paddingRight: () => 3,
          paddingTop: () => 2,
          paddingBottom: () => 2,
        },
        margin: [0, 10, 0, 0],
      },
    ],
    styles: options?.customStyles || {
      header: {
        fontSize: 14,
        bold: true,
        margin: [0, 0, 0, 5],
      },
    },
    footer: (currentPage: number, pageCount: number) => ({
      text: `Page ${currentPage} of ${pageCount}`,
      alignment: "center",
      margin: [0, 10, 0, 0],
      fontSize: 10,
    }),
    defaultStyle: {
      fontSize: fontSizes.cell,
      lineHeight: 1.2,
    },
  };

  let fileName = options?.customFilename;
  if (!fileName) {
    const timestamp =
      options?.includeTimestamp !== false
        ? `_${new Date().toISOString().replace(/[:.]/g, '-').split('T')[0]}`
        : '';
    fileName = `${header.toLowerCase().replace(/\s+/g, '_')}${timestamp}.pdf`;
  }

  pdfMake.createPdf(documentDefinition).download(fileName);
};



export const generateSubscriberLabel = (data: any[]) => {
    if (!Array.isArray(data) || data.length === 0) return;
    
    const normalize = (v: any, fallback = 'Not specified') => (v === undefined || v === null || v === '' ? fallback : v);
    const copyValueKeys = ["Number of Copies", "Copies", "copies", "Quantity", "quantity"];

    const buildSingleLabel = (item: any) => {
        const copiesFieldKey = copyValueKeys.find(k => item[k] !== undefined && item[k] !== null && item[k] !== '');
        const copiesValue = copiesFieldKey ? item[copiesFieldKey] : null;
        
        const detailsStack: any[] = [
            { text: `Product Name: ${normalize(item['Product Name'])}`, fontSize: 8, margin: [5, 5, 5, 2], noWrap: false },
            { text: `Subscription Id: ${normalize(item['Subscription Id'])}`, fontSize: 8, margin: [5, 2, 5, 2], noWrap: false },
            { text: `Issue Date: ${normalize(item['Issue Date'])}`, fontSize: 8, margin: [5, 2, 5, 3], noWrap: false },
            { text: 'To:', bold: true, margin: [5, 2, 5, 2], fontSize: 9 },
            { text: normalize(item['Subscriber'], 'Subscriber Name'), margin: [7, 1, 5, 1], fontSize: 10, noWrap: false },
            { text: normalize(item['Address'], 'Address'), margin: [7, 1, 5, 1], fontSize: 10, noWrap: false },
            { text: normalize(item['State'], 'State'), margin: [7, 1, 5, 1], fontSize: 10, noWrap: false },
            { text: `Contact: ${normalize(item['Contact'], 'Contact')}`, margin: [7, 1, 5, 3], fontSize: 10, noWrap: false }
        ];

        if (copiesValue > 1) {
            const copiesStack: any[] = [
                {
                    table: {
                        widths: [24],
                        body: [[{
                            stack: [
                                { text: copiesValue.toString(), style: 'copiesBoxValue', alignment: 'center' },
                                { text: 'COPIES', style: 'copiesHeader', alignment: 'center' }
                            ],
                            alignment: 'center'
                        }]]
                    },
                    layout: {
                        hLineWidth: () => 1.2,
                        vLineWidth: () => 1.2,
                        hLineColor: () => '#2c3e50',
                        vLineColor: () => '#2c3e50',
                        hLineStyle: () => 'dashed',
                        vLineStyle: () => 'dashed',
                        paddingLeft: () => 2,
                        paddingRight: () => 2,
                        paddingTop: () => 2,
                        paddingBottom: () => 2
                    },
                    margin: [3, 5, 3, 3]
                }
            ];

            return {
                columns: [
                    { width: '75%', stack: detailsStack },
                    { width: '25%', stack: copiesStack }
                ],
                columnGap: 5
            };
        }

        return { stack: detailsStack };
    };

    const pages: any[] = [];
    for (let i = 0; i < data.length; i += 10) {
        const pageLabels = data.slice(i, i + 10);
        const tableRows: any[] = [];
        
        for (let row = 0; row < 5; row++) {
            const leftIndex = row * 2;
            const rightIndex = leftIndex + 1;
            
            const leftLabel = leftIndex < pageLabels.length ? pageLabels[leftIndex] : null;
            const rightLabel = rightIndex < pageLabels.length ? pageLabels[rightIndex] : null;
            
            const rowCells = [
                // Left cell (column 1)
                leftLabel ? buildSingleLabel(leftLabel) : { 
                    text: '', 
                    margin: [0, 0, 0, 0],
                    border: [false, false, false, false] // Remove all borders for empty cells
                },
                // Right cell (column 2)
                rightLabel ? buildSingleLabel(rightLabel) : { 
                    text: '', 
                    margin: [0, 0, 0, 0],
                    border: [false, false, false, false] // Remove all borders for empty cells
                }
            ];
            
            tableRows.push(rowCells);
        }
        
        // Verify we have exactly 5 rows (safety check)
        if (tableRows.length !== 5) {
            console.error(`ERROR: Expected exactly 5 rows, got ${tableRows.length}`);
        }
        
        const pageContent = {
            table: {
                widths: ['50%', '50%'], // EXACTLY 2 columns at 50% each
                heights: [135, 135, 135, 135, 135], // EXACTLY 5 rows - reduced height to prevent overflow
                body: tableRows
            },
            layout: {
                hLineWidth: (i: number, node: any) => {
                    return 1.2;
                },
                vLineWidth: (i: number, node: any) => {
                    return 1.2;
                },
                hLineColor: () => '#444444',
                vLineColor: () => '#444444',
                hLineStyle: () => 'dashed',
                vLineStyle: () => 'dashed',
                paddingLeft: () => 8,
                paddingRight: () => 8,
                paddingTop: () => 8,
                paddingBottom: () => 8
            },
            pageBreak: i + 10 < data.length ? 'after' : undefined
        };
        
        pages.push(pageContent);
    }

    const docDefinition: TDocumentDefinitions = {
        pageSize: 'A4',
        pageMargins: [20, 20, 20, 20], // Even margins to prevent overflow
        content: pages,
        styles: {
            copiesHeader: { bold: true, fontSize: 6, color: '#34495e', margin: [0, -1, 0, 0] },
            copiesBoxValue: { bold: true, fontSize: 9, color: '#2c3e50', margin: [0, 0, 0, -1] }
        },
        defaultStyle: { fontSize: 9, lineHeight: 1.2 }, // Increased for better readability
        footer: (currentPage: number, pageCount: number) => ({
            text: `Page ${currentPage} of ${pageCount}`,
            alignment: 'center',
            fontSize: 8,
            margin: [0, 10, 0, 0],
            color: '#666666'
        })
    };

    pdfMake.createPdf(docDefinition).download(`Subscriptions_Label-${new Date().toISOString()}.pdf`);
};

export const formatDate = (date: string): string => {
    const d = new Date(date);
    return `${d.getDate()}-${d.getMonth() + 1}-${d.getFullYear()}`;
}

export const convertINDdata = (data: any) => {
    const date = new Date(data);
    return date.toLocaleString('en-IN', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
};

export const sessionStorageSet = (key: string, value: any) => {
    if (typeof value === 'object') {
        sessionStorage.setItem(key, JSON.stringify(value));
    } else {
        sessionStorage.setItem(key, value);
    }
}

export const sessionStorageGet = (key: string) => { 
    const value = sessionStorage.getItem(key);
    if (value) {
        try {
            return JSON.parse(value);
        } catch (e) {
            return value;
        }
    }
    return '';
}

export const sessionStorageRemove = (key: string) => {
    sessionStorage.removeItem(key);
}