from pathlib import Path
import tempfile, shutil, datetime
from orizeon_coaching_fix import fix
root=Path(__file__).resolve().parent
assert (root/'build.py').exists() and 'orizeon.fr' in (root/'config.json').read_text(encoding='utf-8'), 'Placer les deux scripts à la racine ORIZEON'
with tempfile.TemporaryDirectory() as t:
 w=Path(t);shutil.copytree(root/'public',w/'public');fix(w)
 source=(root/'build.py').read_text(encoding='utf-8')
 marker='# ORIZEON_COACHING_V3'
 if marker not in source: source+='\n'+marker+'\nfrom orizeon_coaching_fix import fix as _fix_coaching\nfrom pathlib import Path as _FixPath\n_fix_coaching(_FixPath(__file__).resolve().parent)\n'
 compile(source,'build.py','exec')
 backup=root.parent/('ORIZEON_backup_V3_'+datetime.datetime.now().strftime('%Y%m%d_%H%M%S_%f'));backup.mkdir();shutil.copytree(root/'public',backup/'public');shutil.copy2(root/'build.py',backup/'build.py')
 for p in (w/'public').rglob('*'):
  if p.is_file():
   dest=root/p.relative_to(w)
   if not dest.exists() or dest.read_bytes()!=p.read_bytes(): dest.parent.mkdir(parents=True,exist_ok=True);shutil.copy2(p,dest)
 (root/'build.py').write_text(source,encoding='utf-8')
 print('Installation terminée. Sauvegarde :',backup)
