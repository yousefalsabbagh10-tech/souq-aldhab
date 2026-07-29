import re

def fix(path):
    with open(path, 'r', encoding='utf-8') as f:
        content = f.read()
    
    # Remove all pagination imports
    content = re.sub(r"import Pagination from '\.\./components/Pagination';\n?", "", content)
    # Remove all downloadCSV imports
    content = re.sub(r"import \{ downloadCSV, generatePrintTable \} from '\.\./utils/export';\n?", "", content)
    
    # Add them back once at the top (after framer-motion)
    content = content.replace(
        "import { motion, AnimatePresence } from 'framer-motion';",
        "import { motion, AnimatePresence } from 'framer-motion';\nimport Pagination from '../components/Pagination';\nimport { downloadCSV, generatePrintTable } from '../utils/export';"
    )
    
    with open(path, 'w', encoding='utf-8') as f:
        f.write(content)

fix(r'c:\Users\NOUR\Desktop\souq aldhab\souq aldhab\frontend\src\pages\Persons.tsx')
fix(r'c:\Users\NOUR\Desktop\souq aldhab\souq aldhab\frontend\src\pages\Shops.tsx')
print("Fix applied successfully.")
