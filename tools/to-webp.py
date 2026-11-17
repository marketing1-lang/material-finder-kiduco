import sys, os, glob
from PIL import Image
src_dir, out_dir = sys.argv[1], sys.argv[2]
os.makedirs(out_dir, exist_ok=True)
tot_in = tot_out = 0
for f in sorted(glob.glob(os.path.join(src_dir, '*.jpg'))):
    name = os.path.splitext(os.path.basename(f))[0]
    out = os.path.join(out_dir, name + '.webp')
    im = Image.open(f).convert('RGB')
    im.save(out, 'WEBP', quality=82, method=6)
    tot_in += os.path.getsize(f)
    tot_out += os.path.getsize(out)
print('files=%d  jpg=%.0fKB  webp=%.0fKB  ratio=%.2f' % (len(glob.glob(os.path.join(out_dir,'*.webp'))), tot_in/1024, tot_out/1024, tot_out/tot_in))
