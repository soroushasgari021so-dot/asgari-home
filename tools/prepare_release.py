
from pathlib import Path
import sys

MAIN = Path("lib/main.dart")
source = MAIN.read_text(encoding="utf-8")

def once(old, new, label):
    global source
    count = source.count(old)
    if count != 1:
        raise SystemExit(f"Patch stopped: expected one match for {label}, found {count}. No file was written.")
    source = source.replace(old, new, 1)

once("title: 'ASGARI HOME',", "title: 'asgarihome',", "app title")

if "final matchesSearch = search.isEmpty" not in source:
    if "final matchesSearch = search.isEmpty" not in source:
    once(
    '''                final title = (item['title'] ?? '').toString();
                final neighborhood =
                    (item['neighborhood'] ?? '').toString();
                final category = (item['category'] ?? '').toString();

                final matchesSearch = searchText.isEmpty ||
                    title.contains(searchText) ||
                    neighborhood.contains(searchText);''',
    '''                final title = (item['title'] ?? '').toString();
                final neighborhood =
                    (item['neighborhood'] ?? '').toString();
                final fileCode = normalizeDigits(
                    (item['file_code'] ?? '').toString()).toUpperCase();
                final category = (item['category'] ?? '').toString();

                final matchesSearch = searchText.isEmpty ||
                    title.contains(searchText) ||
                    neighborhood.contains(searchText) ||
                    fileCode.contains(searchText);''',
    "public search"
    )
once(
'''                  detailRow(Icons.swap_horiz, 'نوع معامله', category),
                  detailRow(Icons.home_work, 'نوع ملک', propertyType),''',
'''                  detailRow(Icons.qr_code, 'کد فایل', fileCode),
                  detailRow(Icons.swap_horiz, 'نوع معامله', category),
                  detailRow(Icons.home_work, 'نوع ملک', propertyType),''',
"details code row"
)
admin_code_label = "کد فایل: ${item['file_code']}"
if admin_code_label not in source:
    once(
    '''                        Text(
                              item['title']?.toString() ?? '',
                              style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 15,
                              ),
                            ),
                            const SizedBox(height: 4),''',
    '''                        Text(
                              item['title']?.toString() ?? '',
                              style: const TextStyle(
                                fontWeight: FontWeight.bold,
                                fontSize: 15,
                              ),
                            ),
                            if ((item['file_code'] ?? '').toString().isNotEmpty)
                              Text('کد فایل: ${item['file_code']}',
                                  style: const TextStyle(color: gold, fontWeight: FontWeight.bold)),
                            const SizedBox(height: 8),''',
    "admin code label"
    )
once(
'''  late final TextEditingController titleController;
  late final TextEditingController areaController;''',
'''  late final TextEditingController titleController;
  late final TextEditingController fileCodeController;
  late final TextEditingController areaController;''',
"file code controller declaration"
)
once(
'''    titleController = TextEditingController(
      text: item['title']?.toString() ?? '',
    );
    areaController = TextEditingController(''',
'''    titleController = TextEditingController(
      text: item['title']?.toString() ?? '',
    );
    fileCodeController = TextEditingController(
      text: item['file_code']?.toString() ?? '',
    );
    areaController = TextEditingController(''',
"file code controller init"
)
once(
'''    titleController.dispose();
    areaController.dispose();''',
'''    titleController.dispose();
    fileCodeController.dispose();
    areaController.dispose();''',
"file code controller dispose"
)
once(
'''                  textField('عنوان فایل', titleController, required: true),
                  DropdownButtonFormField<String>(''',
'''                  textField('عنوان فایل', titleController, required: true),
                  textField('کد فایل (الزامی؛ مانند ۱۰۲۵ یا AS-1025)',
                      fileCodeController, required: true),
                  DropdownButtonFormField<String>(''',
"file code input"
)
once(
'''      final client = Supabase.instance.client;

      final uploadedUrls = await uploadNewImages();''',
'''      final client = Supabase.instance.client;
      final fileCode = normalizeDigits(fileCodeController.text.trim()).toUpperCase();
      if (fileCode.isEmpty || !RegExp(r'^[A-Z0-9-]+$').hasMatch(fileCode)) {
        throw Exception('کد فایل الزامی است و فقط باید شامل حروف انگلیسی، عدد یا خط تیره باشد.');
      }

      final matchingCodes = await client
          .from('public_listings')
          .select('id')
          .ilike('file_code', fileCode);
      final currentId = widget.item?['id']?.toString();
      final duplicate = matchingCodes.any(
        (row) => row['id']?.toString() != currentId,
      );
      if (duplicate) {
        throw Exception('این کد فایل قبلاً برای ملک دیگری ثبت شده است.');
      }

      final uploadedUrls = await uploadNewImages();''',
"unique code validation"
)
once(
'''      final data = <String, dynamic>{
        'title': titleController.text.trim(),
        'category': category,''',
'''      final data = <String, dynamic>{
        'title': titleController.text.trim(),
        'file_code': fileCode,
        'category': category,''',
"persist file code"
)

MAIN.write_text(source, encoding="utf-8")
print("Patched lib/main.dart.")
