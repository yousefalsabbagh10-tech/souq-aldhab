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

filepath = r'c:\Users\NOUR\Desktop\souq aldhab\souq aldhab\frontend\src\pages\Dashboard.tsx'

replacements = [
    (
        "import {\n  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer\n} from 'recharts';",
        "import {\n  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,\n  PieChart, Pie, Cell\n} from 'recharts';"
    ),
    (
        "const chartBg     = theme === 'dark' ? '#111e1b' : '#fdfcf9';\n  const chartBorder = theme === 'dark' ? 'rgba(197,160,90,0.18)' : 'rgba(155,126,63,0.15)';",
        "const chartBg     = theme === 'dark' ? '#111e1b' : '#fdfcf9';\n  const chartBorder = theme === 'dark' ? 'rgba(197,160,90,0.18)' : 'rgba(155,126,63,0.15)';\n  const PIE_COLORS = [chartGold, 'var(--amber)', 'var(--emerald)'];"
    ),
    (
        "<div className=\"grid grid-cols-1 xl:grid-cols-3 gap-6\">",
        "<div className=\"grid grid-cols-1 xl:grid-cols-4 gap-6\">"
    ),
    (
        "        {/* System Health */}",
        "        {/* Donut Chart - Status Distribution */}\n        <motion.div variants={item} className=\"vercel-card p-8 space-y-6\">\n          <div>\n            <h3 className=\"text-sm font-black uppercase tracking-[0.2em] flex items-center gap-3\"\n              style={{ color: v('text-primary') }}>\n              <div className=\"w-2 h-2 rounded-full\" style={{ backgroundColor: v('gold') }} />\n              توزع حالات البلاغات\n            </h3>\n            <p className=\"meta-label mt-1\" style={{ color: v('text-muted') }}>حالة البلاغات المسجلة في السجل</p>\n          </div>\n          <div className=\"h-56 w-full relative z-10\">\n            {isMounted && (\n              <ResponsiveContainer width=\"100%\" height=\"100%\">\n                <PieChart>\n                  <Pie\n                    data={stats?.status_distribution || []}\n                    innerRadius={60}\n                    outerRadius={80}\n                    paddingAngle={5}\n                    dataKey=\"value\"\n                    stroke=\"none\"\n                  >\n                    {(stats?.status_distribution || []).map((entry: any, index: number) => (\n                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />\n                    ))}\n                  </Pie>\n                  <Tooltip \n                    contentStyle={{ backgroundColor: chartBg, border: `1px solid ${chartBorder}`, borderRadius: '14px', fontSize: '11px', boxShadow: '0 16px 40px rgba(0,0,0,0.25)', backdropFilter: 'blur(16px)' }}\n                    itemStyle={{ color: chartGold, fontWeight: '900' }}\n                  />\n                </PieChart>\n              </ResponsiveContainer>\n            )}\n          </div>\n          <div className=\"flex flex-wrap items-center justify-center gap-3 pt-4 border-t\" style={{ borderColor: v('border') }}>\n            {(stats?.status_distribution || []).map((entry: any, index: number) => (\n              <div key={entry.name} className=\"flex items-center gap-1.5\">\n                <div className=\"w-2 h-2 rounded-full\" style={{ backgroundColor: PIE_COLORS[index % PIE_COLORS.length] }} />\n                <span className=\"text-[10px] font-bold\" style={{ color: v('text-secondary') }}>{entry.name}</span>\n              </div>\n            ))}\n          </div>\n        </motion.div>\n\n        {/* System Health */}"
    )
]

patch_file(filepath, replacements)
