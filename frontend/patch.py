import re

def patch_file(filepath, replacements):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()
    
    for search_str, replace_str in replacements:
        if search_str in content:
            content = content.replace(search_str, replace_str)
            print(f"Patched {search_str[:30]}...")
        else:
            print(f"COULD NOT FIND {search_str[:30]}... in {filepath}")
            
    with open(filepath, 'w', encoding='utf-8', newline='') as f:
        f.write(content)

# Patch Persons.tsx
persons_file = r'c:\Users\NOUR\Desktop\souq aldhab\souq aldhab\frontend\src\pages\Persons.tsx'

p_replacements = [
    (
        "import { motion, AnimatePresence } from 'framer-motion';",
        "import { motion, AnimatePresence } from 'framer-motion';\nimport Pagination from '../components/Pagination';\nimport { downloadCSV, generatePrintTable } from '../utils/export';"
    ),
    (
        "  ClockIcon,\n  ExclamationCircleIcon\n} from '@heroicons/react/24/outline';",
        "  ClockIcon,\n  ExclamationCircleIcon,\n  ArrowDownTrayIcon,\n  PrinterIcon\n} from '@heroicons/react/24/outline';"
    ),
    (
        "const [search, setSearch] = useState('');",
        "const [search, setSearch] = useState('');\n  const [page, setPage] = useState(1);"
    ),
    (
        "const { data: persons, isLoading, refetch } = useQuery({\n    queryKey: ['persons', search],\n    queryFn: async () => {\n      const res = await api.get('/api/persons', {\n        params: { search: search || undefined }\n      });\n      return res.data.data;\n    }\n  });",
        "const { data: paginationData, isLoading, refetch } = useQuery({\n    queryKey: ['persons', search, page],\n    queryFn: async () => {\n      const res = await api.get('/api/persons', {\n        params: { search: search || undefined, page }\n      });\n      return res.data;\n    }\n  });\n\n  const persons = paginationData?.data || [];\n\n  const handleExportCSV = () => {\n    if (!persons.length) return;\n    const headers = [\n      { key: 'full_name', label: 'الاسم الكامل' },\n      { key: 'national_id', label: 'الرقم الوطني' },\n      { key: 'phone', label: 'رقم الهاتف' },\n      { key: 'risk_score', label: 'الموثوقية' }\n    ];\n    downloadCSV(persons, headers, 'persons_registry');\n  };\n\n  const handlePrint = () => {\n    if (!persons.length) return;\n    const headers = [\n      { key: 'full_name', label: 'الاسم الكامل' },\n      { key: 'national_id', label: 'الرقم الوطني' },\n      { key: 'phone', label: 'رقم الهاتف' },\n      { key: 'risk_score', label: 'الموثوقية' }\n    ];\n    generatePrintTable(persons, headers, 'سجل الرقابة المركزية للأشخاص');\n  };"
    ),
    (
        "          <button\n            onClick={() => refetch()}\n            className=\"vercel-button-secondary p-3 md:p-5 rounded-2xl group\"\n            title=\"تحديث البيانات\"\n          >\n            <ArrowPathIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />\n          </button>\n          <button",
        "          <button\n            onClick={() => refetch()}\n            className=\"vercel-button-secondary p-3 md:p-5 rounded-2xl group\"\n            title=\"تحديث البيانات\"\n          >\n            <ArrowPathIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />\n          </button>\n          <button \n            onClick={handleExportCSV}\n            className=\"vercel-button-secondary p-3 md:p-5 rounded-2xl group\"\n            title=\"تصدير كملف CSV\"\n          >\n            <ArrowDownTrayIcon className=\"w-6 h-6\" />\n          </button>\n          <button \n            onClick={handlePrint}\n            className=\"vercel-button-secondary p-3 md:p-5 rounded-2xl group\"\n            title=\"طباعة السجل\"\n          >\n            <PrinterIcon className=\"w-6 h-6\" />\n          </button>\n          <button"
    ),
    (
        "          </AnimatePresence>\n        )}\n      </div>\n\n      {/* Empty State */}",
        "          </AnimatePresence>\n        )}\n      </div>\n\n      {/* Pagination */}\n      {!isLoading && paginationData && (\n        <Pagination\n          currentPage={paginationData.current_page}\n          totalPages={paginationData.last_page}\n          totalItems={paginationData.total}\n          perPage={paginationData.per_page}\n          onPageChange={setPage}\n        />\n      )}\n\n      {/* Empty State */}"
    )
]
patch_file(persons_file, p_replacements)

# Patch Shops.tsx
shops_file = r'c:\Users\NOUR\Desktop\souq aldhab\souq aldhab\frontend\src\pages\Shops.tsx'

s_replacements = [
    (
        "import { motion, AnimatePresence } from 'framer-motion';",
        "import { motion, AnimatePresence } from 'framer-motion';\nimport Pagination from '../components/Pagination';\nimport { downloadCSV, generatePrintTable } from '../utils/export';"
    ),
    (
        "  DocumentTextIcon,\n  ExclamationTriangleIcon\n} from '@heroicons/react/24/outline';",
        "  DocumentTextIcon,\n  ExclamationTriangleIcon,\n  ArrowDownTrayIcon,\n  PrinterIcon\n} from '@heroicons/react/24/outline';"
    ),
    (
        "const [search, setSearch] = useState('');",
        "const [search, setSearch] = useState('');\n  const [page, setPage] = useState(1);"
    ),
    (
        "const { data: shops, isLoading, refetch } = useQuery<Shop[]>({\n    queryKey: ['shops', search],\n    queryFn: async () => {\n      const res = await api.get('/api/shops', {\n        params: { search: search || undefined }\n      });\n      return res.data.data as Shop[];\n    }\n  });",
        "const { data: paginationData, isLoading, refetch } = useQuery({\n    queryKey: ['shops', search, page],\n    queryFn: async () => {\n      const res = await api.get('/api/shops', {\n        params: { search: search || undefined, page }\n      });\n      return res.data;\n    }\n  });\n\n  const shops = (paginationData?.data as Shop[]) || [];\n\n  const handleExportCSV = () => {\n    if (!shops.length) return;\n    const headers = [\n      { key: 'name', label: 'اسم المنشأة' },\n      { key: 'owner_name', label: 'المالك' },\n      { key: 'license_number', label: 'رقم الرخصة' },\n      { key: 'trust_score', label: 'مستوى الثقة' }\n    ];\n    downloadCSV(shops, headers, 'shops_registry');\n  };\n\n  const handlePrint = () => {\n    if (!shops.length) return;\n    const headers = [\n      { key: 'name', label: 'اسم المنشأة' },\n      { key: 'owner_name', label: 'المالك' },\n      { key: 'license_number', label: 'رقم الرخصة' },\n      { key: 'trust_score', label: 'مستوى الثقة' }\n    ];\n    generatePrintTable(shops, headers, 'سجل المنشآت المعتمدة');\n  };"
    ),
    (
        "          <button\n            onClick={() => refetch()}\n            className=\"vercel-button-secondary p-3 md:p-5 rounded-2xl group\"\n            title=\"تحديث البيانات\"\n          >\n            <ArrowPathIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />\n          </button>\n          <button",
        "          <button\n            onClick={() => refetch()}\n            className=\"vercel-button-secondary p-3 md:p-5 rounded-2xl group\"\n            title=\"تحديث البيانات\"\n          >\n            <ArrowPathIcon className={`w-6 h-6 ${isLoading ? 'animate-spin' : 'group-hover:rotate-180 transition-transform duration-500'}`} />\n          </button>\n          <button \n            onClick={handleExportCSV}\n            className=\"vercel-button-secondary p-3 md:p-5 rounded-2xl group\"\n            title=\"تصدير كملف CSV\"\n          >\n            <ArrowDownTrayIcon className=\"w-6 h-6\" />\n          </button>\n          <button \n            onClick={handlePrint}\n            className=\"vercel-button-secondary p-3 md:p-5 rounded-2xl group\"\n            title=\"طباعة السجل\"\n          >\n            <PrinterIcon className=\"w-6 h-6\" />\n          </button>\n          <button"
    ),
    (
        "          </AnimatePresence>\n        )}\n      </div>\n\n      {!isLoading && shops?.length === 0 && (",
        "          </AnimatePresence>\n        )}\n      </div>\n\n      {/* Pagination */}\n      {!isLoading && paginationData && (\n        <Pagination\n          currentPage={paginationData.current_page}\n          totalPages={paginationData.last_page}\n          totalItems={paginationData.total}\n          perPage={paginationData.per_page}\n          onPageChange={setPage}\n        />\n      )}\n\n      {!isLoading && shops?.length === 0 && ("
    )
]
patch_file(shops_file, s_replacements)
