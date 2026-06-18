'use client';

import { useState } from 'react';
import { Database, Copy, Download, RefreshCw, Check } from 'lucide-react';
import { Button, Card, CardHeader, CardTitle, CardContent, Select, Input, Badge } from '@/components/ui';
import { cn } from '@/lib/utils';

const dataTypes = [
  { value: 'personal', label: 'Personal Data' },
  { value: 'contact', label: 'Contact Data' },
  { value: 'identity', label: 'Identity Data' },
  { value: 'banking', label: 'Banking Data' },
  { value: 'business', label: 'Business Data' },
  { value: 'random', label: 'Random Data' },
];

const formatOptions = [
  { value: 'json', label: 'JSON' },
  { value: 'csv', label: 'CSV' },
  { value: 'sql', label: 'SQL INSERT' },
];

// Mock test data generator
const generateTestData = (type: string, count: number) => {
  const data = [];
  const firstNames = ['John', 'Jane', 'Michael', 'Sarah', 'David', 'Emily', 'Robert', 'Lisa'];
  const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Davis', 'Miller', 'Wilson'];
  const cities = ['New York', 'Los Angeles', 'Chicago', 'Houston', 'Phoenix', 'Philadelphia'];
  const states = ['NY', 'CA', 'IL', 'TX', 'AZ', 'PA'];
  
  for (let i = 0; i < count; i++) {
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const cityIndex = Math.floor(Math.random() * cities.length);
    
    switch (type) {
      case 'personal':
        data.push({
          id: i + 1,
          firstName,
          lastName,
          fullName: `${firstName} ${lastName}`,
          dateOfBirth: `19${Math.floor(Math.random() * 80 + 20)}-${String(Math.floor(Math.random() * 12) + 1).padStart(2, '0')}-${String(Math.floor(Math.random() * 28) + 1).padStart(2, '0')}`,
          age: Math.floor(Math.random() * 50) + 18,
          gender: Math.random() > 0.5 ? 'Male' : 'Female',
        });
        break;
      case 'contact':
        data.push({
          id: i + 1,
          email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.com`,
          phone: `+1-${Math.floor(Math.random() * 900 + 100)}-${Math.floor(Math.random() * 900 + 100)}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
          address: `${Math.floor(Math.random() * 9999) + 1} ${['Main', 'Oak', 'Pine', 'Maple', 'Cedar'][Math.floor(Math.random() * 5)]} Street`,
          city: cities[cityIndex],
          state: states[cityIndex],
          zipCode: String(Math.floor(Math.random() * 90000) + 10000),
        });
        break;
      case 'identity':
        data.push({
          id: i + 1,
          pan: `${firstName.slice(0, 3).toUpperCase()}${String(Math.random()).slice(2, 5)}${lastName.slice(0, 2).toUpperCase()}${Math.floor(Math.random() * 10)}`,
          passport: `A${String(Math.floor(Math.random() * 9000000) + 1000000)}`,
          aadhaar: `${String(Math.floor(Math.random() * 9000) + 1000)} ${String(Math.floor(Math.random() * 9000) + 1000)} ${String(Math.floor(Math.random() * 9000) + 1000)}`,
          ssn: `${Math.floor(Math.random() * 900) + 100}-${Math.floor(Math.random() * 90) + 10}-${String(Math.floor(Math.random() * 9000) + 1000)}`,
        });
        break;
      case 'banking':
        data.push({
          id: i + 1,
          accountNumber: `ACC${String(Math.floor(Math.random() * 900000000) + 100000000)}`,
          ifsc: `${states[cityIndex]}B${String(Math.floor(Math.random() * 9000) + 1000)}`,
          cardNumber: `4${String(Math.floor(Math.random() * 900000000000000) + 100000000000000).slice(0, 15)}`,
          upiId: `${firstName.toLowerCase()}${lastName.toLowerCase()}@upi`,
          balance: (Math.random() * 100000).toFixed(2),
        });
        break;
      case 'business':
        data.push({
          id: i + 1,
          companyName: `${['Tech', 'Global', 'Digital', 'Smart', 'Prime'][Math.floor(Math.random() * 5)]} ${['Solutions', 'Systems', 'Corp', 'Industries', 'Services'][Math.floor(Math.random() * 5)]} Inc.`,
          gstin: `${states[cityIndex]}${Math.floor(Math.random() * 90) + 10}${firstName.slice(0, 3).toUpperCase()}${Math.floor(Math.random() * 90) + 10}Z${String(Math.random()).slice(2, 5)}${Math.floor(Math.random() * 9000) + 1000}`,
          cin: `U${String(Math.random()).slice(2, 5)}${states[cityIndex]}${String(Math.random()).slice(2, 5)}L${String(Math.random()).slice(2, 5)}${Math.floor(Math.random() * 90000) + 10000}`,
          website: `www.${firstName.toLowerCase()}${lastName.toLowerCase()}.com`,
        });
        break;
      case 'random':
        data.push({
          id: i + 1,
          uuid: crypto.randomUUID ? crypto.randomUUID() : `uuid-${i}-${Date.now()}`,
          timestamp: new Date(Date.now() - Math.random() * 10000000000).toISOString(),
          lorem: `${['Lorem', 'ipsum', 'dolor', 'sit', 'amet'][Math.floor(Math.random() * 5)]} ${['consectetur', 'adipiscing', 'elit'][Math.floor(Math.random() * 3)]}`,
          number: Math.floor(Math.random() * 10000),
          boolean: Math.random() > 0.5,
          hex: '#' + Math.floor(Math.random() * 16777215).toString(16).padStart(6, '0'),
        });
        break;
    }
  }
  return data;
};

export default function TestDataPage() {
  const [dataType, setDataType] = useState('personal');
  const [count, setCount] = useState(10);
  const [format, setFormat] = useState('json');
  const [generatedData, setGeneratedData] = useState<Record<string, unknown>[]>([]);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    const data = generateTestData(dataType, count);
    setGeneratedData(data);
  };

  const handleCopy = () => {
    let content: string;
    if (format === 'json') {
      content = JSON.stringify(generatedData, null, 2);
    } else if (format === 'csv') {
      if (generatedData.length > 0) {
        const headers = Object.keys(generatedData[0]).join(',');
        const rows = generatedData.map(row => Object.values(row).join(',')).join('\n');
        content = `${headers}\n${rows}`;
      } else {
        content = '';
      }
    } else {
      if (generatedData.length > 0) {
        const tableName = `test_${dataType}_data`;
        const columns = Object.keys(generatedData[0]).join(', ');
        const values = generatedData.map(row => 
          `('${Object.values(row).join("', '")}')`
        ).join(',\n');
        content = `INSERT INTO ${tableName} (${columns}) VALUES\n${values};`;
      } else {
        content = '';
      }
    }
    
    navigator.clipboard.writeText(content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    let content: string;
    let filename: string;
    let mimeType: string;

    if (format === 'json') {
      content = JSON.stringify(generatedData, null, 2);
      filename = `test-data-${dataType}.json`;
      mimeType = 'application/json';
    } else if (format === 'csv') {
      if (generatedData.length > 0) {
        const headers = Object.keys(generatedData[0]).join(',');
        const rows = generatedData.map(row => Object.values(row).join(',')).join('\n');
        content = `${headers}\n${rows}`;
      } else {
        content = '';
      }
      filename = `test-data-${dataType}.csv`;
      mimeType = 'text/csv';
    } else {
      if (generatedData.length > 0) {
        const tableName = `test_${dataType}_data`;
        const columns = Object.keys(generatedData[0]).join(', ');
        const values = generatedData.map(row => 
          `('${Object.values(row).join("', '")}')`
        ).join(',\n');
        content = `INSERT INTO ${tableName} (${columns}) VALUES\n${values};`;
      } else {
        content = '';
      }
      filename = `test-data-${dataType}.sql`;
      mimeType = 'application/sql';
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="p-6 lg:p-8">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-900">Test Data Generator</h1>
        <p className="text-slate-600 mt-1">Generate realistic test data for your testing needs</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Configuration */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Database className="w-5 h-5 mr-2 text-indigo-500" />
                Configuration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Select
                label="Data Type"
                options={dataTypes}
                value={dataType}
                onChange={(e) => setDataType(e.target.value)}
              />
              <Input
                label="Number of Records"
                type="number"
                min={1}
                max={1000}
                value={count}
                onChange={(e) => setCount(parseInt(e.target.value) || 10)}
              />
              <Select
                label="Output Format"
                options={formatOptions}
                value={format}
                onChange={(e) => setFormat(e.target.value)}
              />
              <Button className="w-full" onClick={handleGenerate}>
                <RefreshCw className="w-4 h-4 mr-2" />
                Generate Data
              </Button>
            </CardContent>
          </Card>

          {/* Data Type Info */}
          <Card className="mt-4">
            <CardHeader>
              <CardTitle>Data Types</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {dataTypes.map(dt => (
                  <div 
                    key={dt.value}
                    className={cn(
                      'p-3 rounded-lg border cursor-pointer transition-colors',
                      dataType === dt.value 
                        ? 'border-indigo-300 bg-indigo-50' 
                        : 'border-slate-200 hover:border-slate-300'
                    )}
                    onClick={() => setDataType(dt.value)}
                  >
                    <p className="font-medium text-sm text-slate-900">{dt.label}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Results */}
        <div className="lg:col-span-2">
          <Card className="h-full">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle>
                Generated Data ({generatedData.length} records)
              </CardTitle>
              {generatedData.length > 0 && (
                <div className="flex space-x-2">
                  <Button variant="secondary" size="sm" onClick={handleCopy}>
                    {copied ? (
                      <>
                        <Check className="w-4 h-4 mr-1" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-1" />
                        Copy
                      </>
                    )}
                  </Button>
                  <Button variant="secondary" size="sm" onClick={handleDownload}>
                    <Download className="w-4 h-4 mr-1" />
                    Download
                  </Button>
                </div>
              )}
            </CardHeader>
            <CardContent>
              {generatedData.length > 0 ? (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-200">
                        {Object.keys(generatedData[0]).map(key => (
                          <th 
                            key={key}
                            className="px-4 py-2 text-left font-medium text-slate-600 bg-slate-50"
                          >
                            {key}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {generatedData.slice(0, 20).map((row, i) => (
                        <tr key={i} className="hover:bg-slate-50">
                          {Object.values(row).map((val, j) => (
                            <td key={j} className="px-4 py-2 text-slate-700 font-mono text-xs">
                              {String(val)}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  {generatedData.length > 20 && (
                    <p className="text-sm text-slate-500 text-center py-4">
                      Showing 20 of {generatedData.length} records. Download to see all.
                    </p>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-16">
                  <Database className="w-16 h-16 text-slate-200 mb-4" />
                  <p className="text-slate-500">
                    Click &quot;Generate Data&quot; to create test data
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
