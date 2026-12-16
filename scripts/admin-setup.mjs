import {mkdirSync,writeFileSync,existsSync} from 'node:fs'
import {randomBytes} from 'node:crypto'
const file='.data/admin-setup.txt'
mkdirSync('.data',{recursive:true})
if(!existsSync(file))writeFileSync(file,randomBytes(32).toString('hex')+'\n',{flag:'wx',mode:0o600})
console.log('Your private setup code is in '+file+'. Open /admin and enter the code to create the owner account. Keep this file private.')
