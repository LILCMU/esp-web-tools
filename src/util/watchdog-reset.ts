import { ESPLoader } from "esptool-js";
import { sleep } from "./sleep";

export const watchdogReset = async (esploader: ESPLoader) => {
  console.log("Triggering reset (watchdog reset)");
  // the code is adapted from esptool.py's esp_reset_hw_watchdog function
  // https://github.com/espressif/esptool/blob/d303927abbbab56edd15b993eb72962b8a137e71/esptool/targets/esp32s3.py#L350

  const RTCCNTL_BASE_REG = 0x60008000;

  const RTC_CNTL_OPTION1_REG = RTCCNTL_BASE_REG + 0x12c;
  const RTC_CNTL_FORCE_DOWNLOAD_BOOT_MASK = 0x1;

  const RTC_CNTL_WDTCONFIG0_REG = RTCCNTL_BASE_REG + 0x0098;
  const RTC_CNTL_WDTCONFIG1_REG = RTCCNTL_BASE_REG + 0x009c;
  const RTC_CNTL_WDTWPROTECT_REG = RTCCNTL_BASE_REG + 0x00b0;
  const RTC_CNTL_WDT_WKEY = 0x50d83aa1;

  await esploader.writeReg(
    RTC_CNTL_OPTION1_REG,
    0,
    RTC_CNTL_FORCE_DOWNLOAD_BOOT_MASK,
  );

  await esploader.writeReg(RTC_CNTL_WDTWPROTECT_REG, RTC_CNTL_WDT_WKEY); // unlock
  await esploader.writeReg(RTC_CNTL_WDTCONFIG1_REG, 2000); // set WDT timeout
  await esploader.writeReg(
    RTC_CNTL_WDTCONFIG0_REG,
    (1 << 31) | (5 << 28) | (1 << 8) | 2,
  ); // enable WDT
  await esploader.writeReg(RTC_CNTL_WDTWPROTECT_REG, 0); // lock

  await sleep(500);
};
