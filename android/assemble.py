"""Small offline build for workstations with the Android SDK but no Gradle cache."""
from pathlib import Path
import os,subprocess,shutil,zipfile
root=Path(__file__).resolve().parents[1]
src=root/'android/app/src/main'
out=root/'android/build/local'
web=root/'android/build/web'
subprocess.run(['node','bundle.cjs'],cwd=root,check=True)
sdk=Path(os.environ.get('ANDROID_HOME',Path.home()/'AppData/Local/Android/Sdk'))
java=Path(os.environ.get('JAVA_HOME','C:/Program Files/Android/Android Studio/jbr'))/'bin'
tools=sdk/'build-tools/35.0.0'
out.mkdir(exist_ok=True,parents=True)
jar=sdk/'platforms/android-35/android.jar'
def run(*a):
    subprocess.run([str(x) for x in a],cwd=out,check=True)
os.chdir(out)
package=Path('package-ink')
for d in [Path('code'),package/'art'/'myth',package/'art'/'voyage',package/'art'/'cast',package/'art'/'kit',package/'art'/'reels',package/'art'/'fields',Path('dex')]:d.mkdir(exist_ok=True,parents=True)
Path('manifest').mkdir(exist_ok=True)
Path('manifest/AndroidManifest.xml').write_text((src/'AndroidManifest.xml').read_text('utf8').replace('<manifest ','<manifest package="com.greathunt.game" ',1),encoding='utf8')
for file in ['ui.js','winds.js','landfall.js','galley.js','salt.js','journal.js','motion.js','hunt.js','campaign.js','lodge.js','bestiary.js','saga.js','roads.js','trails.js','wilds.js','lesson.js','workbench.js','index.html','art/OFL-kurale.txt','art/OFL-alegreya.txt','art/OFL-ptsans.txt']:
    shutil.copyfile(root/file,package/file)
for file in ['hunt.css',*(web/'list.txt').read_text('utf8').splitlines()]:
    shutil.copyfile(web/file,package/file)
run(tools/'aapt2.exe','compile','--dir',src/'res','-o','res.zip')
run(tools/'aapt2.exe','link','-o','base.apk','-I',jar,'--manifest','manifest/AndroidManifest.xml','--min-sdk-version','26','--target-sdk-version','35','--version-code','24','--version-name','0.21.0','--java','code','-A',package,'res.zip')
run(java/'javac.exe','--release','8','-cp',jar,'-encoding','UTF-8','-d','code',src/'java/HuntActivity.java','code/com/greathunt/game/R.java')
assert Path('code/com/greathunt/game/HuntActivity.class').is_file()
run(java/'java.exe','-cp',tools/'lib/d8.jar','com.android.tools.r8.D8','--min-api','26','--lib',jar,'--output','dex',*Path('code').rglob('*.class'))
with zipfile.ZipFile('base.apk') as base, zipfile.ZipFile('unsigned.apk','w') as z:
    for f in base.infolist():
        z.writestr(f.filename,base.read(f),compress_type=f.compress_type)
    z.write('dex/classes.dex','classes.dex')
run(tools/'zipalign.exe','-f','4','unsigned.apk','aligned.apk')
if not Path('debug.jks').exists():
    run(java/'keytool.exe','-genkeypair','-keystore','debug.jks','-storepass','android','-keypass','android','-alias','androiddebugkey','-keyalg','RSA','-validity','10000','-dname','CN=Android Debug,O=Android,C=US')
sign=[java/'java.exe','-jar',tools/'lib/apksigner.jar']
apk=root/'Great-Hunt-debug.apk'
run(*sign,'sign','--ks','debug.jks','--ks-pass','pass:android','--out',apk,'aligned.apk')
run(*sign,'verify','--verbose',apk)
with zipfile.ZipFile(apk) as game:
    assert game.testzip() is None
    for file in package.rglob('*'):
        if file.is_file():
            assert game.read('assets/'+file.relative_to(package).as_posix())==file.read_bytes()
