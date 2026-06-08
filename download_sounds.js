const fs = require('fs');
const path = require('path');
const https = require('https');

const animals = {
    'Dog': 'https://upload.wikimedia.org/wikipedia/commons/d/d0/Dog_barking.ogg',
    'Cat': 'https://upload.wikimedia.org/wikipedia/commons/4/4d/Cat_meow.ogg',
    'Mouse': 'https://upload.wikimedia.org/wikipedia/commons/6/67/Mice_squeaking.ogg',
    'Hamster': 'https://upload.wikimedia.org/wikipedia/commons/4/4e/Hamster_squeak.ogg', // Fallback
    'Rabbit': 'https://upload.wikimedia.org/wikipedia/commons/2/23/Rabbit_sound.ogg', // Fallback
    'Fox': 'https://upload.wikimedia.org/wikipedia/commons/3/30/Red_fox_bark.ogg',
    'Bear': 'https://upload.wikimedia.org/wikipedia/commons/b/b3/Bear_growl.ogg',
    'Panda': 'https://upload.wikimedia.org/wikipedia/commons/9/91/Giant_panda_vocalization.ogg',
    'Koala': 'https://upload.wikimedia.org/wikipedia/commons/5/52/Koala_bellowing.ogg',
    'Tiger': 'https://upload.wikimedia.org/wikipedia/commons/e/e0/Tiger_roar.ogg',
    'Lion': 'https://upload.wikimedia.org/wikipedia/commons/7/71/Lion_roar.ogg',
    'Cow': 'https://upload.wikimedia.org/wikipedia/commons/c/c5/Cow_moo.ogg',
    'Pig': 'https://upload.wikimedia.org/wikipedia/commons/8/87/Pig_oink.ogg',
    'Frog': 'https://upload.wikimedia.org/wikipedia/commons/d/d3/Frog_croak.ogg',
    'Monkey': 'https://upload.wikimedia.org/wikipedia/commons/7/7b/Monkey_chatter.ogg',
    'Chicken': 'https://upload.wikimedia.org/wikipedia/commons/4/44/Chicken_clucking.ogg',
    'Penguin': 'https://upload.wikimedia.org/wikipedia/commons/1/1a/Emperor_penguin.ogg',
    'Duck': 'https://upload.wikimedia.org/wikipedia/commons/8/82/Duck_quack.ogg',
    'Owl': 'https://upload.wikimedia.org/wikipedia/commons/9/9f/Tawny_owl_hoot.ogg',
    'Bee': 'https://upload.wikimedia.org/wikipedia/commons/2/21/Bee_buzzing.ogg'
};

const destDir = path.join(__dirname, 'client', 'assets', 'sounds', 'animals');
if (!fs.existsSync(destDir)) {
    fs.mkdirSync(destDir, { recursive: true });
}

function download(url, dest) {
    return new Promise((resolve) => {
        if(!url) return resolve(false);
        const options = {
            headers: { 'User-Agent': 'EduBattle/1.0 (priyavartjakhar@gmail.com) Node.js' }
        };
        https.get(url, options, (res) => {
            if (res.statusCode === 301 || res.statusCode === 302) {
                return download(res.headers.location, dest).then(resolve);
            }
            if (res.statusCode !== 200) {
                return resolve(false);
            }
            const file = fs.createWriteStream(dest);
            res.pipe(file);
            file.on('finish', () => {
                file.close();
                resolve(true);
            });
        }).on('error', () => {
            fs.unlink(dest, () => {});
            resolve(false);
        });
    });
}

async function scrapeWikiAudio(query) {
    const searchUrl = `https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${query}%20sound%20filetype:ogg&format=json`;
    return new Promise(resolve => {
        https.get(searchUrl, res => {
            let data = '';
            res.on('data', c => data += c);
            res.on('end', async () => {
                try {
                    const parsed = JSON.parse(data);
                    if (parsed.query.search.length > 0) {
                        const title = parsed.query.search[0].title;
                        const fileUrl = `https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url&format=json`;
                        https.get(fileUrl, res2 => {
                            let data2 = '';
                            res2.on('data', c => data2 += c);
                            res2.on('end', () => {
                                try {
                                    const parsed2 = JSON.parse(data2);
                                    const pages = parsed2.query.pages;
                                    const page = Object.values(pages)[0];
                                    if (page && page.imageinfo && page.imageinfo.length > 0) {
                                        resolve(page.imageinfo[0].url);
                                    } else {
                                        resolve(null);
                                    }
                                } catch(e) { resolve(null); }
                            });
                        });
                    } else {
                        resolve(null);
                    }
                } catch(e) { resolve(null); }
            });
        }).on('error', () => resolve(null));
    });
}

async function main() {
    for (const animal of Object.keys(animals)) {
        const directUrl = animals[animal];
        let filepath = path.join(destDir, `${animal.toLowerCase()}.ogg`);
        let success = await download(directUrl, filepath);
        if (!success) {
            console.log(`Fallback search for ${animal}...`);
            const fallbackUrl = await scrapeWikiAudio(animal);
            if (fallbackUrl) {
                console.log(`Downloading fallback for ${animal}: ${fallbackUrl}`);
                success = await download(fallbackUrl, filepath);
            }
        }
        if (success) {
            console.log(`Downloaded ${animal}`);
        } else {
            console.log(`Failed to download ${animal}`);
        }
    }
}
main();
