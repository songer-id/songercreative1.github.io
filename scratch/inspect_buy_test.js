const fs = require('fs');

if (fs.existsSync('scratch/test_buy_flow_and_simulation_modal.js')) {
  console.log(fs.readFileSync('scratch/test_buy_flow_and_simulation_modal.js', 'utf8').slice(0, 2000));
}
