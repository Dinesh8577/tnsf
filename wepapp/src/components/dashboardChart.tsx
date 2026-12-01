function getDynamicSubscriptionChartOptions(
    title: string, 
    categories: string[], 
    data: number[], 
    colors: string[],
    onClickBar: (key: string | number,tableType:string) =>void,
    tableType:string
): Highcharts.Options {
        return {
            chart: {
                type: 'column',
                backgroundColor: '#ffffff',
                style: {
                    fontFamily: 'Inter, sans-serif'
                },
                borderRadius: 8,
                spacing: [30, 20, 30, 20],
                plotBackgroundColor: {
                    linearGradient: { x1: 0, y1: 0, x2: 0, y2: 1 },
                    stops: [
                        [0, 'rgba(0, 0, 0, 0.02)'],
                        [1, 'rgba(0, 0, 0, 0)']
                    ]
                },
                height:350
            },
            title: {
                text: title,
                align: 'left',
                margin: 25,
                style: {
                    color: '#000000',
                    fontSize: '20px',
                    fontWeight: '600'
                }
            },
            yAxis: {
                title: {
                    text: 'Count',
                    style: {
                        color: '#000000'
                    }
                },
                allowDecimals: false,
                gridLineColor: 'rgba(0, 0, 0, 0.1)',
                labels: {
                    style: {
                        color: '#000000'
                    }
                }
            },
            xAxis: {
                categories,
                title: { text: null },
                labels: {
                    style: {
                        color: '#000000'
                    },
                    // useHTML: true,
                    // formatter: function () {
                    //   const value = this.value as string;
                    //   return value.length > 10 ? value.split(" ")[0] + "…" : value;
                    // }
                    useHTML: true,
                    formatter: function (this: Highcharts.AxisLabelsFormatterContextObject) {
                      const value = this.value as string;
                      
                      const words = value.split(" ");
                      return words.join("<br>");
                    }
                },
                lineColor: 'rgba(0, 0, 0, 0.1)',
                tickColor: 'rgba(0, 0, 0, 0.1)'
            },
            plotOptions: {
                series: {
                    borderWidth: 0,
                    dataLabels: {
                        enabled: true,
                        format: '{point.y}',
                        style: {
                            color: '#000000',
                            textOutline: 'none',
                            fontWeight: '500'
                        }
                    },
                    cursor: 'pointer',
                    states: {
                        hover: {
                            brightness: 0.2
                        }
                    },
                    point: {
                        events: {
                            click: function () {
                                const key = this.category;  
                                const y: any = this.y  
                                if( y > 0){
                                  onClickBar(key, tableType);
                                }                           
                            },
                            mouseOver: function () {
                                this.series.chart.container.style.cursor = 'pointer';
                            }
                        }
                    }
                },
                column: {
                    depth: 45,
                    colorByPoint: true,
                    borderRadius: '20%',
                }
            },
            tooltip: {
                headerFormat: '<span style="font-size:13px;font-weight:bold">{point.key}</span><table>',
                pointFormat: `
                    <tr>
                        <td style="color:{series.color};padding:8px">
                            <span style="color:#000000">${title}: </span>
                        </td>
                        <td style="padding:8px">
                            <b style="color:#000000">{point.y}</b>
                        </td>
                    </tr>`,
                footerFormat: '</table>',
                shared: true,
                useHTML: true,
                backgroundColor: 'rgba(255, 255, 255, 0.9)',
                borderColor: 'rgba(0, 0, 0, 0.2)',
                borderRadius: 8,
                shadow: true
            },
            legend: {
                enabled: false
            },
            credits: {
                enabled: false
            },
            accessibility: {
                enabled: false
            },
            series: [{
                type: 'column',
                name: title,
                data: data.map((value: any, index: any) => ({
                    y: value,
                    pointWidth: 40,
                    color: colors[index],
                })),
                animation: {
                    duration: 1000,
                    defer: 150
                }
            }]
        }
    };

export default getDynamicSubscriptionChartOptions;