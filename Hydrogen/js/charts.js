/**
 * Charts Module for Hydrogen Production Simulator
 * Real-time data visualization using Chart.js
 */

class HydrogenCharts {
    constructor() {
        this.performanceChart = null;
        this.energyChart = null;
        this.chartColors = {
            primary: '#4ecdc4',
            secondary: '#a8e6cf',
            accent: '#f39c12',
            danger: '#e74c3c',
            success: '#2ecc71',
            info: '#3498db'
        };
        
        this.initCharts();
    }
    
    initCharts() {
        this.createPerformanceChart();
        this.createEnergyChart();
        this.setupChartUpdates();
    }
    
    createPerformanceChart() {
        const ctx = document.getElementById('performance-chart');
        if (!ctx) return;
        
        this.performanceChart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: [],
                datasets: [
                    {
                        label: 'Efficiency (%)',
                        data: [],
                        borderColor: this.chartColors.primary,
                        backgroundColor: this.chartColors.primary + '20',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'H₂ Production (L/min)',
                        data: [],
                        borderColor: this.chartColors.success,
                        backgroundColor: this.chartColors.success + '20',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    },
                    {
                        label: 'Power Input (kW)',
                        data: [],
                        borderColor: this.chartColors.accent,
                        backgroundColor: this.chartColors.accent + '20',
                        borderWidth: 3,
                        fill: true,
                        tension: 0.4,
                        pointRadius: 4,
                        pointHoverRadius: 6
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                interaction: {
                    intersect: false,
                    mode: 'index'
                },
                plugins: {
                    title: {
                        display: true,
                        text: 'Real-time Performance Metrics',
                        color: '#ffffff',
                        font: {
                            size: 16,
                            weight: '600'
                        }
                    },
                    legend: {
                        labels: {
                            color: '#ffffff',
                            usePointStyle: true,
                            padding: 20
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: this.chartColors.primary,
                        borderWidth: 1,
                        cornerRadius: 8,
                        displayColors: true
                    }
                },
                scales: {
                    x: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Time (seconds)',
                            color: '#ffffff'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#ffffff'
                        }
                    },
                    y: {
                        display: true,
                        title: {
                            display: true,
                            text: 'Value',
                            color: '#ffffff'
                        },
                        grid: {
                            color: 'rgba(255, 255, 255, 0.1)'
                        },
                        ticks: {
                            color: '#ffffff'
                        }
                    }
                },
                animation: {
                    duration: 750,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }
    
    createEnergyChart() {
        const ctx = document.getElementById('energy-chart');
        if (!ctx) return;
        
        this.energyChart = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: [
                    'Electrolysis Efficiency',
                    'Thermal Losses',
                    'Electrical Losses',
                    'Gas Compression',
                    'Water Treatment'
                ],
                datasets: [{
                    data: [75, 10, 8, 4, 3],
                    backgroundColor: [
                        this.chartColors.success,
                        this.chartColors.danger,
                        this.chartColors.accent,
                        this.chartColors.info,
                        this.chartColors.secondary
                    ],
                    borderColor: '#ffffff',
                    borderWidth: 2,
                    hoverOffset: 4
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    title: {
                        display: true,
                        text: 'Energy Distribution Analysis',
                        color: '#ffffff',
                        font: {
                            size: 16,
                            weight: '600'
                        }
                    },
                    legend: {
                        position: 'bottom',
                        labels: {
                            color: '#ffffff',
                            padding: 20,
                            usePointStyle: true
                        }
                    },
                    tooltip: {
                        backgroundColor: 'rgba(0, 0, 0, 0.8)',
                        titleColor: '#ffffff',
                        bodyColor: '#ffffff',
                        borderColor: this.chartColors.primary,
                        borderWidth: 1,
                        cornerRadius: 8,
                        callbacks: {
                            label: function(context) {
                                const label = context.label || '';
                                const value = context.parsed || 0;
                                return `${label}: ${value}%`;
                            }
                        }
                    }
                },
                animation: {
                    animateRotate: true,
                    animateScale: true,
                    duration: 1000,
                    easing: 'easeInOutQuart'
                }
            }
        });
    }
    
    setupChartUpdates() {
        // Listen for parameter changes to update charts
        document.addEventListener('parameterChange', (event) => {
            this.updatePerformanceChart(event.detail);
        });
        
        // Listen for simulation state changes
        document.addEventListener('simulationStateChange', (event) => {
            this.updateEnergyChart(event.detail);
        });
    }
    
    updatePerformanceChart(data) {
        if (!this.performanceChart) return;
        
        const currentTime = this.performanceChart.data.labels.length;
        
        // Add new data points
        this.performanceChart.data.labels.push(currentTime);
        this.performanceChart.data.datasets[0].data.push(data.metrics.efficiency);
        this.performanceChart.data.datasets[1].data.push(data.metrics.h2Production);
        this.performanceChart.data.datasets[2].data.push(data.metrics.powerInput);
        
        // Keep only last 30 data points for smooth visualization
        if (this.performanceChart.data.labels.length > 30) {
            this.performanceChart.data.labels.shift();
            this.performanceChart.data.datasets.forEach(dataset => {
                dataset.data.shift();
            });
        }
        
        // Update chart
        this.performanceChart.update('none');
    }
    
    updateEnergyChart(data) {
        if (!this.energyChart) return;
        
        // Calculate new energy distribution based on current efficiency
        const efficiency = data.metrics.efficiency;
        const thermalLosses = Math.max(5, 15 - efficiency * 0.1);
        const electricalLosses = Math.max(3, 12 - efficiency * 0.08);
        const gasCompression = Math.max(2, 6 - efficiency * 0.03);
        const waterTreatment = Math.max(1, 4 - efficiency * 0.02);
        
        // Update chart data
        this.energyChart.data.datasets[0].data = [
            efficiency,
            thermalLosses,
            electricalLosses,
            gasCompression,
            waterTreatment
        ];
        
        // Update chart with animation
        this.energyChart.update();
    }
    
    updateFromSimulationData(simulationData) {
        if (!simulationData || !simulationData.history) return;
        
        // Update performance chart with historical data
        if (this.performanceChart) {
            this.performanceChart.data.labels = simulationData.history.time;
            this.performanceChart.data.datasets[0].data = simulationData.history.efficiency;
            this.performanceChart.data.datasets[1].data = simulationData.history.h2Production;
            this.performanceChart.data.datasets[2].data = simulationData.history.powerInput;
            this.performanceChart.update();
        }
        
        // Update energy chart based on current metrics
        if (this.energyChart && simulationData.metrics) {
            this.updateEnergyChart({ metrics: simulationData.metrics });
        }
    }
    
    addDataPoint(time, efficiency, h2Production, powerInput) {
        if (!this.performanceChart) return;
        
        this.performanceChart.data.labels.push(time);
        this.performanceChart.data.datasets[0].data.push(efficiency);
        this.performanceChart.data.datasets[1].data.push(h2Production);
        this.performanceChart.data.datasets[2].data.push(powerInput);
        
        // Keep only last 30 data points
        if (this.performanceChart.data.labels.length > 30) {
            this.performanceChart.data.labels.shift();
            this.performanceChart.data.datasets.forEach(dataset => {
                dataset.data.shift();
            });
        }
        
        this.performanceChart.update('none');
    }
    
    resetCharts() {
        if (this.performanceChart) {
            this.performanceChart.data.labels = [];
            this.performanceChart.data.datasets.forEach(dataset => {
                dataset.data = [];
            });
            this.performanceChart.update();
        }
        
        if (this.energyChart) {
            this.energyChart.data.datasets[0].data = [75, 10, 8, 4, 3];
            this.energyChart.update();
        }
    }
    
    exportChartData() {
        if (!this.performanceChart) return null;
        
        return {
            performance: {
                labels: this.performanceChart.data.labels,
                datasets: this.performanceChart.data.datasets.map(dataset => ({
                    label: dataset.label,
                    data: dataset.data
                }))
            },
            energy: {
                labels: this.energyChart.data.labels,
                data: this.energyChart.data.datasets[0].data
            }
        };
    }
    
    // Method to update chart themes
    updateChartTheme(isDark = true) {
        const textColor = isDark ? '#ffffff' : '#000000';
        const gridColor = isDark ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.1)';
        
        if (this.performanceChart) {
            this.performanceChart.options.plugins.title.color = textColor;
            this.performanceChart.options.plugins.legend.labels.color = textColor;
            this.performanceChart.options.scales.x.title.color = textColor;
            this.performanceChart.options.scales.y.title.color = textColor;
            this.performanceChart.options.scales.x.ticks.color = textColor;
            this.performanceChart.options.scales.y.ticks.color = textColor;
            this.performanceChart.options.scales.x.grid.color = gridColor;
            this.performanceChart.options.scales.y.grid.color = gridColor;
            this.performanceChart.update();
        }
        
        if (this.energyChart) {
            this.energyChart.options.plugins.title.color = textColor;
            this.energyChart.options.plugins.legend.labels.color = textColor;
            this.energyChart.update();
        }
    }
    
    // Method to add custom annotations
    addAnnotation(chartType, annotation) {
        if (chartType === 'performance' && this.performanceChart) {
            // Add annotation to performance chart
            this.performanceChart.options.plugins.annotation = {
                annotations: [annotation]
            };
            this.performanceChart.update();
        }
    }
    
    // Method to highlight specific data points
    highlightDataPoint(chartType, index) {
        if (chartType === 'performance' && this.performanceChart) {
            // Reset all points
            this.performanceChart.data.datasets.forEach(dataset => {
                dataset.pointRadius = 4;
                dataset.pointHoverRadius = 6;
            });
            
            // Highlight specific point
            this.performanceChart.data.datasets.forEach(dataset => {
                if (dataset.data[index] !== undefined) {
                    dataset.pointRadius = 8;
                    dataset.pointHoverRadius = 10;
                }
            });
            
            this.performanceChart.update();
        }
    }
    
    // Method to add trend lines
    addTrendLine(chartType, datasetIndex) {
        if (chartType === 'performance' && this.performanceChart) {
            const data = this.performanceChart.data.datasets[datasetIndex].data;
            if (data.length < 2) return;
            
            // Calculate linear regression
            const n = data.length;
            let sumX = 0, sumY = 0, sumXY = 0, sumX2 = 0;
            
            for (let i = 0; i < n; i++) {
                sumX += i;
                sumY += data[i];
                sumXY += i * data[i];
                sumX2 += i * i;
            }
            
            const slope = (n * sumXY - sumX * sumY) / (n * sumX2 - sumX * sumX);
            const intercept = (sumY - slope * sumX) / n;
            
            // Create trend line data
            const trendData = [];
            for (let i = 0; i < n; i++) {
                trendData.push(slope * i + intercept);
            }
            
            // Add trend line dataset
            this.performanceChart.data.datasets.push({
                label: 'Trend Line',
                data: trendData,
                borderColor: this.chartColors.info,
                backgroundColor: 'transparent',
                borderWidth: 2,
                fill: false,
                tension: 0,
                pointRadius: 0,
                borderDash: [5, 5]
            });
            
            this.performanceChart.update();
        }
    }
}

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = HydrogenCharts;
}
